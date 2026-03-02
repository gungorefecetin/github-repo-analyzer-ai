import asyncio
import logging
import time
from pathlib import Path
from typing import Optional

from models.events import (
    ai_chunk_event,
    ai_section_complete_event,
    complete_event,
    data_event,
    error_event,
    status_event,
)
from utils.cache import analysis_cache

from .ai_analyzer import AIAnalyzer
from .dependency_parser import DependencyParser
from .file_analyzer import FileAnalyzer
from .github_service import GitHubService
from .quality_scorer import QualityScorer
from .tech_detector import TechDetector

logger = logging.getLogger(__name__)

AI_SECTIONS = ["architecture", "quality", "onboarding", "security", "suggestions"]
SECTION_TITLES = {
    "architecture": "Architecture Overview",
    "quality": "Code Quality Assessment",
    "onboarding": "Onboarding Guide",
    "security": "Security Analysis",
    "suggestions": "Improvement Suggestions",
}

# Priority files to read for AI context (order matters)
PRIORITY_FILES = [
    "README.md", "readme.md", "package.json", "pyproject.toml",
    "tsconfig.json", "next.config.js", "next.config.ts", "next.config.mjs",
    "src/index.ts", "src/index.js", "src/app.ts", "src/app.js",
    "app/layout.tsx", "app/page.tsx",
    "main.py", "app.py", "manage.py",
    "docker-compose.yml", "Dockerfile",
    ".github/workflows/ci.yml",
]


class AnalysisOrchestrator:
    """Coordinates the full analysis pipeline and emits SSE events."""

    def __init__(
        self,
        github: GitHubService,
        files: FileAnalyzer,
        deps: DependencyParser,
        ai: AIAnalyzer,
        quality: QualityScorer,
        tech: TechDetector,
    ):
        self.github = github
        self.files = files
        self.deps = deps
        self.ai = ai
        self.quality = quality
        self.tech = tech

    async def run(
        self,
        repo_url: str,
        event_queue: asyncio.Queue,
        analysis_id: str,
        branch: Optional[str] = None,
    ) -> None:
        """Run full analysis pipeline, emitting events to queue."""
        repo_path = None
        start_time = time.time()

        try:
            # Phase 1: Clone
            await event_queue.put(
                status_event("cloning", "Cloning repository...", 5)
            )
            owner, repo_name = self.github.parse_github_url(repo_url)
            metadata = await self.github.fetch_repo_metadata(owner, repo_name)
            repo_path = self.github.clone_repo(
                repo_url, branch or metadata["default_branch"]
            )
            await event_queue.put(
                status_event("cloned", "Repository cloned", 15, metadata=metadata)
            )

            # Store initial results in cache
            analysis_cache.set(analysis_id, {
                "analysis_id": analysis_id,
                "repo_url": repo_url,
                "repo_name": repo_name,
                "owner": owner,
                "status": "processing",
                "metadata": metadata,
            })

            # Phase 2: File analysis
            await event_queue.put(
                status_event("analyzing_files", "Analyzing file structure...", 20)
            )
            file_tree = self.files.build_file_tree(repo_path)
            await event_queue.put(data_event("file_tree", file_tree))

            stats = self.files.get_language_stats(repo_path)
            await event_queue.put(data_event("stats", stats))
            await event_queue.put(
                status_event("files_done", "File analysis complete", 35)
            )

            # Update cache
            cached = analysis_cache.get(analysis_id)
            cached["file_tree"] = file_tree
            cached["stats"] = stats

            # Phase 3: Tech stack detection
            tech_stack = self.tech.detect(repo_path)
            await event_queue.put(data_event("tech_stack", tech_stack))
            await event_queue.put(
                status_event("tech_done", "Tech stack detected", 40)
            )
            cached["tech_stack"] = tech_stack

            # Phase 4: Dependency parsing
            await event_queue.put(
                status_event("parsing_deps", "Parsing dependencies...", 45)
            )
            dependencies = self.deps.parse_dependencies(repo_path)
            await event_queue.put(data_event("dependencies", dependencies))
            await event_queue.put(
                status_event("deps_done", "Dependencies parsed", 55)
            )
            cached["dependencies"] = dependencies

            # Phase 5: AI analysis (streamed sections)
            repo_context = self._build_repo_context(repo_path)
            file_tree_summary = self._summarize_tree(file_tree, max_depth=3)
            ai_analysis = {}

            progress_per_section = 8
            for i, section in enumerate(AI_SECTIONS):
                progress = 55 + (i * progress_per_section)
                await event_queue.put(
                    status_event(
                        f"ai_{section}",
                        f"AI analyzing: {SECTION_TITLES[section]}...",
                        progress,
                    )
                )

                full_content = ""
                async for chunk in self.ai.analyze_section(
                    section, repo_context, file_tree_summary, tech_stack, stats
                ):
                    full_content += chunk
                    await event_queue.put(ai_chunk_event(section, chunk))

                title = SECTION_TITLES[section]
                ai_analysis[section] = {"title": title, "content": full_content}
                await event_queue.put(
                    ai_section_complete_event(section, title, full_content)
                )

            cached["ai_analysis"] = ai_analysis

            # Phase 6: Quality score
            await event_queue.put(
                status_event("scoring", "Calculating quality score...", 95)
            )
            quality_score = self.quality.score(repo_path, tech_stack)
            await event_queue.put(data_event("quality_score", quality_score))
            cached["quality_score"] = quality_score

            # Done
            duration_ms = int((time.time() - start_time) * 1000)
            cached["status"] = "complete"
            cached["duration_ms"] = duration_ms
            await event_queue.put(complete_event(analysis_id, duration_ms))

            logger.info(
                f"Analysis {analysis_id} completed in {duration_ms}ms"
            )

        except Exception as e:
            logger.error(f"Analysis {analysis_id} failed: {e}", exc_info=True)
            await event_queue.put(error_event(str(e)))
            # Mark as failed in cache
            cached_data = analysis_cache.get(analysis_id)
            if cached_data:
                cached_data["status"] = "failed"
                cached_data["error"] = str(e)

        finally:
            if repo_path:
                self.github.cleanup(repo_path)

    def _build_repo_context(
        self, repo_path: str, max_files: int = 15, max_chars: int = 30000
    ) -> str:
        """Read key files to provide context to GPT-4o."""
        root = Path(repo_path)
        context_parts = []
        total_chars = 0

        for pf in PRIORITY_FILES:
            if len(context_parts) >= max_files:
                break
            path = root / pf
            if path.exists() and path.is_file():
                try:
                    content = path.read_text(errors="ignore")[:3000]
                    entry = f"--- {pf} ---\n{content}\n"
                    if total_chars + len(entry) > max_chars:
                        break
                    context_parts.append(entry)
                    total_chars += len(entry)
                except Exception:
                    continue

        return "\n".join(context_parts)

    def _summarize_tree(
        self, tree: dict, max_depth: int = 3, current_depth: int = 0
    ) -> str:
        """Convert file tree to indented text for AI context."""
        if current_depth >= max_depth:
            return ""

        indent = "  " * current_depth
        if tree["type"] == "directory":
            result = f"{indent}{tree['name']}/"
        else:
            result = f"{indent}{tree['name']}"
        lines = [result]

        if tree["type"] == "directory":
            children = tree.get("children", [])
            for child in children[:20]:
                child_text = self._summarize_tree(child, max_depth, current_depth + 1)
                if child_text:
                    lines.append(child_text)
            if len(children) > 20:
                lines.append(f"{indent}  ... ({len(children) - 20} more)")

        return "\n".join(lines)
