# PRD: RepoLens — AI-Powered GitHub Repository Analyzer

> **Paste any GitHub repo URL → Get an instant AI-generated architecture breakdown, code quality report, and interactive dependency graph.**

---

## 1. Project Overview

### 1.1 Vision
RepoLens is a full-stack web application that takes a GitHub repository URL, clones and analyzes the codebase, and produces a comprehensive, AI-generated architecture report — streamed in real-time to an interactive dashboard with dependency visualizations, code quality metrics, and comparative analysis.

### 1.2 Why This Project?
- **Recruiters will use it themselves** — "Let me check this candidate's repo" → instant architecture analysis
- **Nobody has built this well** — existing tools are CLI-only or text-only; none combine AI analysis + interactive visualization + real-time streaming
- **Shows full-stack depth** — GitHub API, file system parsing, LLM orchestration, SSE streaming, interactive graphs, data visualization
- **Solves a real problem** — developer onboarding, code review, open-source evaluation

### 1.3 Tech Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Graphs | React Flow (interactive dependency graph) |
| Charts | Recharts (code quality dashboard) |
| Real-time | Server-Sent Events (SSE) |
| Backend | FastAPI (Python) |
| AI | OpenAI GPT-4o API |
| GitHub | GitHub REST API v3 + git clone |
| Deploy | Vercel (frontend) + Railway (backend) |

### 1.4 Target CV Bullets
```
RepoLens — AI-Powered GitHub Repository Analyzer — repolens.dev | github
- Built a real-time codebase analysis tool using GPT-4o with SSE streaming, processing repos with 50K+ files
- Designed interactive dependency graphs with React Flow and comparative dashboards for multi-repo analysis
- Integrated GitHub REST API for automated repo cloning, file tree parsing, and tech stack detection
```

---

## 2. Core Features

### 2.1 Feature Map

```
┌─────────────────────────────────────────────────────────────┐
│                        REPOLENS                              │
├──────────────┬──────────────┬───────────────┬───────────────┤
│   Analyze    │   Explore    │   Compare     │   History     │
│              │              │               │               │
│ • URL input  │ • File tree  │ • Side-by-side│ • Past repos  │
│ • Stream AI  │ • Dep graph  │ • Radar chart │ • Quick re-   │
│   analysis   │ • File stats │ • Metric diff │   analyze     │
│ • Tech stack │ • Code view  │               │               │
│ • Quality    │              │               │               │
│   report     │              │               │               │
└──────────────┴──────────────┴───────────────┴───────────────┘
```

### 2.2 Feature Details

#### F1: Repository Analysis (Core)
User pastes a GitHub URL → system clones repo → produces:
1. **Tech Stack Detection** — Languages, frameworks, databases, CI/CD, package managers
2. **Architecture Analysis** — Design patterns, folder structure rationale, entry points
3. **Code Quality Signals** — Test presence, linting config, README quality, documentation coverage
4. **Onboarding Guide** — "If you're new to this repo, read these files in this order"
5. **Security Flags** — Exposed secrets patterns, .env in repo, vulnerable dependency patterns

#### F2: Interactive Codebase Explorer
- **Zoomable File Tree** — React Flow graph showing all files/folders
- **Dependency Graph** — Which file imports which, colored by module
- **File Type Distribution** — Pie/bar chart of languages used
- **Size Heatmap** — Larger files = bigger nodes

#### F3: Comparative Analysis
- Analyze 2 repos side by side
- Radar chart comparing: code quality, documentation, test coverage, architecture clarity, dependency health
- "Winner" indicators per metric

#### F4: Analysis History
- LocalStorage-based (MVP) — save last 10 analyzed repos
- Quick re-analyze button
- Compare any two from history

---

## 3. System Architecture

### 3.1 High-Level Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 14)                    │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │  Analyze  │  │  Explore │  │  Compare │  │   History    │   │
│  │   Page    │  │   Page   │  │   Page   │  │    Page      │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────────────┘   │
│       │              │             │                             │
│       └──────────────┼─────────────┘                            │
│                      │                                          │
│              SSE EventSource + REST fetch                       │
└──────────────────────┼──────────────────────────────────────────┘
                       │
                       │ HTTPS
                       │
┌──────────────────────┼──────────────────────────────────────────┐
│                   BACKEND (FastAPI)                              │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │                   API Layer                          │        │
│  │  POST /api/analyze    → Start analysis               │        │
│  │  GET  /api/stream/:id → SSE stream results           │        │
│  │  GET  /api/repo/:id   → Get cached analysis          │        │
│  │  POST /api/compare    → Compare two repos            │        │
│  │  GET  /api/health     → Health check                 │        │
│  └──────────────┬──────────────────────────────────────┘        │
│                 │                                                │
│  ┌──────────────▼──────────────────────────────────────┐        │
│  │              Analysis Pipeline                       │        │
│  │                                                      │        │
│  │  1. GitHubService  → Clone repo, fetch metadata      │        │
│  │  2. FileAnalyzer   → Parse tree, detect languages    │        │
│  │  3. DependencyParser → Extract imports/requires      │        │
│  │  4. AIAnalyzer     → GPT-4o architecture analysis    │        │
│  │  5. QualityScorer  → Calculate quality metrics       │        │
│  └──────────────┬──────────────────────────────────────┘        │
│                 │                                                │
│  ┌──────────────▼─────────┐  ┌─────────────────────────┐       │
│  │    OpenAI GPT-4o API   │  │   GitHub REST API v3    │       │
│  │    (streaming)         │  │   + git clone            │       │
│  └────────────────────────┘  └─────────────────────────┘       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐       │
│  │              In-Memory Cache (dict)                    │       │
│  │    analysis_id → { status, results, progress }        │       │
│  └──────────────────────────────────────────────────────┘       │
└──────────────────────────────────────────────────────────────────┘
```

### 3.2 Analysis Pipeline Flow

```
User submits URL
       │
       ▼
  ┌─────────┐     SSE Event: { type: "status", message: "Cloning repository..." }
  │  Clone   │────────────────────────────────────────────►  Frontend
  │  Repo    │
  └────┬─────┘
       │
       ▼
  ┌─────────┐     SSE Event: { type: "file_tree", data: {...} }
  │  Parse   │────────────────────────────────────────────►  Frontend
  │  Files   │     SSE Event: { type: "stats", data: {...} }
  └────┬─────┘
       │
       ▼
  ┌─────────┐     SSE Event: { type: "dependencies", data: {...} }
  │  Extract │────────────────────────────────────────────►  Frontend
  │  Deps    │
  └────┬─────┘
       │
       ▼
  ┌─────────┐     SSE Event: { type: "ai_chunk", data: "..." }  (streaming)
  │  AI      │────────────────────────────────────────────►  Frontend
  │  Analysis│     SSE Event: { type: "ai_chunk", data: "..." }
  └────┬─────┘     SSE Event: { type: "ai_complete", data: {...} }
       │
       ▼
  ┌─────────┐     SSE Event: { type: "quality", data: {...} }
  │  Quality │────────────────────────────────────────────►  Frontend
  │  Score   │
  └────┬─────┘
       │
       ▼
  ┌─────────┐     SSE Event: { type: "complete", data: { analysis_id } }
  │  Done    │────────────────────────────────────────────►  Frontend
  └──────────┘
```

---

## 4. API Specification

### 4.1 POST /api/analyze
Start a new repository analysis.

```json
// Request
{
    "repo_url": "https://github.com/vercel/next.js",
    "branch": "main"  // optional, defaults to default branch
}

// Response (immediate)
{
    "analysis_id": "a1b2c3d4",
    "status": "processing",
    "stream_url": "/api/stream/a1b2c3d4"
}
```

### 4.2 GET /api/stream/{analysis_id}
SSE stream of analysis progress and results.

```
Event Types:

1. status
data: { "type": "status", "phase": "cloning", "message": "Cloning repository...", "progress": 10 }

2. file_tree
data: { "type": "file_tree", "data": {
    "name": "next.js",
    "type": "directory",
    "children": [
        { "name": "src", "type": "directory", "children": [...] },
        { "name": "package.json", "type": "file", "size": 2048, "language": "JSON" }
    ],
    "total_files": 1247,
    "total_dirs": 89
}}

3. stats
data: { "type": "stats", "data": {
    "languages": {
        "TypeScript": { "files": 420, "lines": 85000, "percentage": 62.3 },
        "JavaScript": { "files": 180, "lines": 32000, "percentage": 23.4 },
        "CSS": { "files": 45, "lines": 8500, "percentage": 6.2 },
        "JSON": { "files": 67, "lines": 4200, "percentage": 3.1 },
        "Other": { "files": 35, "lines": 6800, "percentage": 5.0 }
    },
    "total_files": 747,
    "total_lines": 136500,
    "avg_file_size_lines": 183
}}

4. tech_stack
data: { "type": "tech_stack", "data": {
    "languages": ["TypeScript", "JavaScript"],
    "frameworks": ["Next.js", "React"],
    "testing": ["Jest", "Playwright"],
    "linting": ["ESLint", "Prettier"],
    "ci_cd": ["GitHub Actions"],
    "package_manager": "pnpm",
    "database": [],
    "containerization": ["Docker"]
}}

5. dependencies
data: { "type": "dependencies", "data": {
    "nodes": [
        { "id": "src/index.ts", "label": "index.ts", "group": "src", "size": 120 },
        { "id": "src/utils/parser.ts", "label": "parser.ts", "group": "utils", "size": 85 }
    ],
    "edges": [
        { "source": "src/index.ts", "target": "src/utils/parser.ts" },
        { "source": "src/index.ts", "target": "src/config.ts" }
    ]
}}

6. ai_chunk (streamed token-by-token)
data: { "type": "ai_chunk", "section": "architecture", "content": "This repository follows..." }

7. ai_section_complete
data: { "type": "ai_section_complete", "section": "architecture", "data": {
    "title": "Architecture Overview",
    "content": "Full markdown content...",
    "patterns": ["Monorepo", "Plugin Architecture", "Convention over Configuration"]
}}

AI Sections (streamed sequentially):
- architecture: Architecture overview + patterns detected
- quality: Code quality assessment
- onboarding: New developer onboarding guide
- security: Security observations
- suggestions: Improvement suggestions

8. quality_score
data: { "type": "quality_score", "data": {
    "overall": 78,
    "breakdown": {
        "documentation": 85,
        "testing": 72,
        "code_structure": 80,
        "dependency_health": 75,
        "ci_cd": 90,
        "security": 65
    },
    "badges": {
        "has_readme": true,
        "has_contributing": true,
        "has_license": true,
        "has_tests": true,
        "has_ci": true,
        "has_linting": true,
        "has_types": true,
        "has_docker": true
    }
}}

9. complete
data: { "type": "complete", "analysis_id": "a1b2c3d4", "duration_ms": 12400 }

10. error
data: { "type": "error", "message": "Repository not found or is private" }
```

### 4.3 GET /api/repo/{analysis_id}
Get cached analysis results (for revisiting/sharing).

```json
// Response
{
    "analysis_id": "a1b2c3d4",
    "repo_url": "https://github.com/vercel/next.js",
    "repo_name": "next.js",
    "owner": "vercel",
    "analyzed_at": "2026-02-23T14:30:00Z",
    "file_tree": { ... },
    "stats": { ... },
    "tech_stack": { ... },
    "dependencies": { ... },
    "ai_analysis": {
        "architecture": { ... },
        "quality": { ... },
        "onboarding": { ... },
        "security": { ... },
        "suggestions": { ... }
    },
    "quality_score": { ... }
}
```

### 4.4 POST /api/compare
Compare two repositories.

```json
// Request
{
    "repo_a": "a1b2c3d4",  // analysis_id or URL
    "repo_b": "e5f6g7h8"   // analysis_id or URL
}

// Response
{
    "repo_a": { "name": "next.js", "owner": "vercel", "quality_score": { ... } },
    "repo_b": { "name": "remix", "owner": "remix-run", "quality_score": { ... } },
    "comparison": {
        "documentation": { "a": 85, "b": 78, "winner": "a" },
        "testing": { "a": 72, "b": 88, "winner": "b" },
        "code_structure": { "a": 80, "b": 82, "winner": "b" },
        "dependency_health": { "a": 75, "b": 70, "winner": "a" },
        "ci_cd": { "a": 90, "b": 85, "winner": "a" },
        "security": { "a": 65, "b": 72, "winner": "b" }
    },
    "ai_summary": "Markdown comparison summary..."
}
```

### 4.5 GET /api/health
```json
{
    "status": "ok",
    "version": "1.0.0",
    "active_analyses": 2,
    "cache_size": 15
}
```

---

## 5. Backend Specification

### 5.1 Project Structure

```
backend/
├── main.py                     # FastAPI app, CORS, lifespan
├── config.py                   # Settings (env vars, constants)
├── requirements.txt
├── .env.example
│
├── routers/
│   ├── analyze.py              # POST /api/analyze
│   ├── stream.py               # GET /api/stream/{id} (SSE)
│   ├── repo.py                 # GET /api/repo/{id}
│   └── compare.py              # POST /api/compare
│
├── services/
│   ├── github_service.py       # Clone repo, fetch metadata via GitHub API
│   ├── file_analyzer.py        # Parse file tree, count lines, detect languages
│   ├── dependency_parser.py    # Extract imports from JS/TS/Python files
│   ├── ai_analyzer.py          # GPT-4o analysis with streaming
│   ├── quality_scorer.py       # Calculate quality metrics
│   └── tech_detector.py        # Detect tech stack from config files
│
├── models/
│   ├── schemas.py              # Pydantic request/response models
│   └── events.py               # SSE event type definitions
│
├── utils/
│   ├── git_utils.py            # Git clone/cleanup helpers
│   ├── file_utils.py           # File reading, language detection
│   └── cache.py                # In-memory analysis cache
│
└── prompts/
    └── analysis_prompts.py     # All GPT-4o prompt templates
```

### 5.2 Core Services Implementation

#### github_service.py
```python
import subprocess
import tempfile
import shutil
import httpx
from pathlib import Path

class GitHubService:
    def __init__(self, github_token: str = None):
        self.token = github_token
        self.headers = {"Authorization": f"token {github_token}"} if github_token else {}
    
    async def fetch_repo_metadata(self, owner: str, repo: str) -> dict:
        """Fetch repo info from GitHub API."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}",
                headers=self.headers
            )
            response.raise_for_status()
            data = response.json()
            return {
                "name": data["name"],
                "owner": data["owner"]["login"],
                "description": data.get("description", ""),
                "stars": data["stargazers_count"],
                "forks": data["forks_count"],
                "default_branch": data["default_branch"],
                "language": data.get("language"),
                "created_at": data["created_at"],
                "updated_at": data["updated_at"],
                "topics": data.get("topics", []),
                "license": data.get("license", {}).get("spdx_id"),
                "open_issues": data["open_issues_count"],
                "size_kb": data["size"]
            }
    
    def clone_repo(self, repo_url: str, branch: str = None) -> str:
        """
        Shallow clone repo to temp directory. Returns path.
        Uses --depth 1 for speed (we don't need git history).
        """
        temp_dir = tempfile.mkdtemp(prefix="repolens_")
        cmd = ["git", "clone", "--depth", "1"]
        if branch:
            cmd.extend(["--branch", branch])
        cmd.extend([repo_url, temp_dir])
        
        subprocess.run(cmd, capture_output=True, text=True, timeout=120, check=True)
        return temp_dir
    
    def cleanup(self, repo_path: str):
        """Remove cloned repo."""
        shutil.rmtree(repo_path, ignore_errors=True)
    
    @staticmethod
    def parse_github_url(url: str) -> tuple[str, str]:
        """Extract owner and repo name from GitHub URL."""
        # Handle: github.com/owner/repo, github.com/owner/repo.git
        # Handle: with or without https://
        import re
        match = re.search(r'github\.com[/:]([^/]+)/([^/.]+)', url)
        if not match:
            raise ValueError(f"Invalid GitHub URL: {url}")
        return match.group(1), match.group(2)
```

#### file_analyzer.py
```python
from pathlib import Path
from collections import defaultdict

# File extension to language mapping
LANGUAGE_MAP = {
    ".py": "Python", ".js": "JavaScript", ".ts": "TypeScript",
    ".tsx": "TypeScript React", ".jsx": "JavaScript React",
    ".java": "Java", ".go": "Go", ".rs": "Rust", ".rb": "Ruby",
    ".php": "PHP", ".cs": "C#", ".cpp": "C++", ".c": "C",
    ".swift": "Swift", ".kt": "Kotlin", ".scala": "Scala",
    ".html": "HTML", ".css": "CSS", ".scss": "SCSS",
    ".json": "JSON", ".yaml": "YAML", ".yml": "YAML",
    ".md": "Markdown", ".sql": "SQL", ".sh": "Shell",
    ".dockerfile": "Docker", ".tf": "Terraform",
}

# Directories to skip
SKIP_DIRS = {
    "node_modules", ".git", "__pycache__", ".next", "dist",
    "build", "target", ".venv", "venv", "vendor", ".cache",
    "coverage", ".idea", ".vscode", "env"
}

# File size limit (skip files larger than this)
MAX_FILE_SIZE = 1_000_000  # 1MB

class FileAnalyzer:
    def build_file_tree(self, repo_path: str) -> dict:
        """Build a nested file tree structure."""
        root = Path(repo_path)
        return self._traverse(root, root)
    
    def _traverse(self, path: Path, root: Path) -> dict:
        if path.is_file():
            return {
                "name": path.name,
                "type": "file",
                "path": str(path.relative_to(root)),
                "size": path.stat().st_size,
                "language": LANGUAGE_MAP.get(path.suffix.lower(), "Other"),
                "extension": path.suffix.lower()
            }
        
        children = []
        try:
            for child in sorted(path.iterdir()):
                if child.name in SKIP_DIRS or child.name.startswith('.'):
                    continue
                children.append(self._traverse(child, root))
        except PermissionError:
            pass
        
        return {
            "name": path.name,
            "type": "directory",
            "path": str(path.relative_to(root)),
            "children": children
        }
    
    def get_language_stats(self, repo_path: str) -> dict:
        """Count files and lines per language."""
        stats = defaultdict(lambda: {"files": 0, "lines": 0})
        total_files = 0
        total_lines = 0
        
        for path in Path(repo_path).rglob("*"):
            if path.is_file() and not self._should_skip(path, repo_path):
                lang = LANGUAGE_MAP.get(path.suffix.lower(), "Other")
                try:
                    if path.stat().st_size < MAX_FILE_SIZE:
                        lines = len(path.read_text(errors="ignore").splitlines())
                        stats[lang]["files"] += 1
                        stats[lang]["lines"] += lines
                        total_files += 1
                        total_lines += lines
                except Exception:
                    continue
        
        # Calculate percentages
        result = {}
        for lang, data in sorted(stats.items(), key=lambda x: x[1]["lines"], reverse=True):
            result[lang] = {
                **data,
                "percentage": round((data["lines"] / total_lines * 100), 1) if total_lines > 0 else 0
            }
        
        return {
            "languages": result,
            "total_files": total_files,
            "total_lines": total_lines,
            "avg_file_size_lines": round(total_lines / total_files) if total_files > 0 else 0
        }
    
    def _should_skip(self, path: Path, root: str) -> bool:
        """Check if file/directory should be skipped."""
        parts = path.relative_to(root).parts
        return any(part in SKIP_DIRS or part.startswith('.') for part in parts)
```

#### dependency_parser.py
```python
import re
from pathlib import Path
from collections import defaultdict

class DependencyParser:
    """Extract import/require relationships from source files."""
    
    # Import patterns per language
    PATTERNS = {
        # JavaScript/TypeScript: import X from './path' or require('./path')
        "js": [
            re.compile(r'import\s+.*?\s+from\s+[\'"](\.[^"\']+)[\'"]'),
            re.compile(r'import\s+[\'"](\.[^"\']+)[\'"]'),
            re.compile(r'require\([\'"](\.[^"\']+)[\'"]\)'),
        ],
        # Python: from .module import X or import module
        "py": [
            re.compile(r'from\s+(\.[^\s]+)\s+import'),
            re.compile(r'import\s+([a-zA-Z_][a-zA-Z0-9_.]+)'),
        ],
    }
    
    # Extensions per parser type
    EXTENSION_MAP = {
        ".js": "js", ".jsx": "js", ".ts": "js", ".tsx": "js",
        ".mjs": "js", ".cjs": "js",
        ".py": "py",
    }
    
    def parse_dependencies(self, repo_path: str, max_files: int = 500) -> dict:
        """
        Returns { nodes: [...], edges: [...] } for React Flow.
        Only includes local imports (starting with . or relative paths).
        """
        root = Path(repo_path)
        nodes = {}
        edges = []
        file_count = 0
        
        for path in root.rglob("*"):
            if file_count >= max_files:
                break
            if not path.is_file():
                continue
            
            ext = path.suffix.lower()
            parser_type = self.EXTENSION_MAP.get(ext)
            if not parser_type:
                continue
            
            rel_path = str(path.relative_to(root))
            
            # Skip node_modules, dist, etc.
            if any(skip in rel_path for skip in ["node_modules", ".git", "dist", "build", "__pycache__"]):
                continue
            
            file_count += 1
            
            # Get folder group (first directory level)
            parts = Path(rel_path).parts
            group = parts[0] if len(parts) > 1 else "root"
            
            # Add node
            try:
                size = len(path.read_text(errors="ignore").splitlines())
            except Exception:
                size = 0
            
            nodes[rel_path] = {
                "id": rel_path,
                "label": path.name,
                "group": group,
                "size": size,
                "language": ext
            }
            
            # Extract imports
            try:
                content = path.read_text(errors="ignore")
                patterns = self.PATTERNS.get(parser_type, [])
                
                for pattern in patterns:
                    for match in pattern.finditer(content):
                        imported = match.group(1)
                        # Resolve relative import to file path
                        resolved = self._resolve_import(path, imported, root, parser_type)
                        if resolved and resolved != rel_path:
                            edges.append({
                                "source": rel_path,
                                "target": resolved
                            })
            except Exception:
                continue
        
        return {
            "nodes": list(nodes.values()),
            "edges": edges
        }
    
    def _resolve_import(self, source_file: Path, import_path: str, root: Path, parser_type: str) -> str | None:
        """Resolve a relative import to an actual file path."""
        if parser_type == "js":
            base_dir = source_file.parent
            target = (base_dir / import_path).resolve()
            
            # Try with extensions
            for ext in [".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"]:
                candidate = Path(str(target) + ext)
                if candidate.exists():
                    try:
                        return str(candidate.relative_to(root))
                    except ValueError:
                        return None
        
        elif parser_type == "py":
            if import_path.startswith("."):
                parts = import_path.lstrip(".").split(".")
                base_dir = source_file.parent
                target = base_dir / "/".join(parts)
                for suffix in [".py", "/__init__.py"]:
                    candidate = Path(str(target) + suffix)
                    if candidate.exists():
                        try:
                            return str(candidate.relative_to(root))
                        except ValueError:
                            return None
        
        return None
```

#### ai_analyzer.py
```python
import openai
from typing import AsyncGenerator
from .prompts.analysis_prompts import (
    ARCHITECTURE_PROMPT,
    QUALITY_PROMPT,
    ONBOARDING_PROMPT,
    SECURITY_PROMPT,
    SUGGESTIONS_PROMPT,
    COMPARISON_PROMPT
)

class AIAnalyzer:
    def __init__(self, api_key: str):
        self.client = openai.AsyncOpenAI(api_key=api_key)
        self.model = "gpt-4o"
    
    async def analyze_section(
        self,
        section: str,
        repo_context: str,
        file_tree_summary: str,
        tech_stack: dict,
        stats: dict
    ) -> AsyncGenerator[str, None]:
        """
        Stream AI analysis for a specific section.
        Yields text chunks as they arrive.
        """
        prompts = {
            "architecture": ARCHITECTURE_PROMPT,
            "quality": QUALITY_PROMPT,
            "onboarding": ONBOARDING_PROMPT,
            "security": SECURITY_PROMPT,
            "suggestions": SUGGESTIONS_PROMPT,
        }
        
        system_prompt = prompts[section]
        
        user_message = f"""
Repository Context:
- Tech Stack: {tech_stack}
- Stats: {stats}

File Tree (top 3 levels):
{file_tree_summary}

Key Files Content:
{repo_context}
"""
        
        stream = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            stream=True,
            max_tokens=2000,
            temperature=0.3
        )
        
        full_content = ""
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                text = chunk.choices[0].delta.content
                full_content += text
                yield text
        
        return full_content
    
    async def compare_repos(self, repo_a_summary: dict, repo_b_summary: dict) -> str:
        """Generate comparison summary between two repos."""
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": COMPARISON_PROMPT},
                {"role": "user", "content": f"Repo A: {repo_a_summary}\n\nRepo B: {repo_b_summary}"}
            ],
            max_tokens=1500,
            temperature=0.3
        )
        return response.choices[0].message.content
```

#### tech_detector.py
```python
from pathlib import Path
import json

class TechDetector:
    """Detect tech stack by analyzing config files and directory structure."""
    
    def detect(self, repo_path: str) -> dict:
        root = Path(repo_path)
        result = {
            "languages": [],
            "frameworks": [],
            "testing": [],
            "linting": [],
            "ci_cd": [],
            "package_manager": None,
            "database": [],
            "containerization": [],
            "cloud": []
        }
        
        files = {str(p.relative_to(root)) for p in root.rglob("*") if p.is_file()}
        file_names = {Path(f).name for f in files}
        
        # Package Managers
        if "package.json" in file_names:
            result["languages"].append("JavaScript/TypeScript")
            if "pnpm-lock.yaml" in file_names:
                result["package_manager"] = "pnpm"
            elif "yarn.lock" in file_names:
                result["package_manager"] = "yarn"
            elif "package-lock.json" in file_names:
                result["package_manager"] = "npm"
            
            # Parse package.json for frameworks
            try:
                pkg = json.loads((root / "package.json").read_text())
                deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
                
                # Frameworks
                framework_map = {
                    "next": "Next.js", "react": "React", "vue": "Vue.js",
                    "angular": "Angular", "svelte": "Svelte", "express": "Express",
                    "fastify": "Fastify", "nest": "NestJS", "nuxt": "Nuxt.js",
                    "gatsby": "Gatsby", "remix": "Remix", "astro": "Astro"
                }
                for key, name in framework_map.items():
                    if any(key in dep for dep in deps):
                        result["frameworks"].append(name)
                
                # Testing
                test_map = {
                    "jest": "Jest", "mocha": "Mocha", "vitest": "Vitest",
                    "playwright": "Playwright", "cypress": "Cypress",
                    "testing-library": "Testing Library"
                }
                for key, name in test_map.items():
                    if any(key in dep for dep in deps):
                        result["testing"].append(name)
                
                # Linting
                if any("eslint" in dep for dep in deps):
                    result["linting"].append("ESLint")
                if any("prettier" in dep for dep in deps):
                    result["linting"].append("Prettier")
                
            except Exception:
                pass
        
        if "requirements.txt" in file_names or "pyproject.toml" in file_names or "setup.py" in file_names:
            result["languages"].append("Python")
            if "pyproject.toml" in file_names:
                result["package_manager"] = result["package_manager"] or "poetry/pip"
            
            # Check for Python frameworks
            for req_file in ["requirements.txt", "pyproject.toml"]:
                try:
                    content = (root / req_file).read_text()
                    if "django" in content.lower(): result["frameworks"].append("Django")
                    if "fastapi" in content.lower(): result["frameworks"].append("FastAPI")
                    if "flask" in content.lower(): result["frameworks"].append("Flask")
                    if "pytest" in content.lower(): result["testing"].append("pytest")
                except Exception:
                    pass
        
        if "go.mod" in file_names:
            result["languages"].append("Go")
        if "Cargo.toml" in file_names:
            result["languages"].append("Rust")
        if "pom.xml" in file_names or "build.gradle" in file_names:
            result["languages"].append("Java")
            if "pom.xml" in file_names: result["package_manager"] = result["package_manager"] or "Maven"
            if "build.gradle" in file_names: result["package_manager"] = result["package_manager"] or "Gradle"
        
        # CI/CD
        if any(".github/workflows" in f for f in files):
            result["ci_cd"].append("GitHub Actions")
        if ".gitlab-ci.yml" in file_names:
            result["ci_cd"].append("GitLab CI")
        if "Jenkinsfile" in file_names:
            result["ci_cd"].append("Jenkins")
        if ".circleci" in {Path(f).parts[0] for f in files if "/" in f}:
            result["ci_cd"].append("CircleCI")
        
        # Containerization
        if "Dockerfile" in file_names or "dockerfile" in file_names:
            result["containerization"].append("Docker")
        if "docker-compose.yml" in file_names or "docker-compose.yaml" in file_names:
            result["containerization"].append("Docker Compose")
        if any("k8s" in f or "kubernetes" in f for f in files):
            result["containerization"].append("Kubernetes")
        
        # Database (from config files or dependencies)
        db_indicators = {
            "prisma": "Prisma", "sequelize": "Sequelize",
            "mongoose": "MongoDB", "typeorm": "TypeORM",
            "sqlalchemy": "SQLAlchemy", "redis": "Redis",
            "postgresql": "PostgreSQL", "mysql": "MySQL"
        }
        all_content = ""
        for config in ["package.json", "requirements.txt", "docker-compose.yml"]:
            try:
                all_content += (root / config).read_text()
            except Exception:
                pass
        for key, name in db_indicators.items():
            if key in all_content.lower():
                result["database"].append(name)
        
        return result
```

#### quality_scorer.py
```python
from pathlib import Path

class QualityScorer:
    """Calculate repository quality metrics."""
    
    def score(self, repo_path: str, tech_stack: dict) -> dict:
        root = Path(repo_path)
        files = {str(p.relative_to(root)) for p in root.rglob("*") if p.is_file()}
        file_names = {Path(f).name.lower() for f in files}
        dir_names = {Path(f).parts[0] for f in files if "/" in f}
        
        badges = {
            "has_readme": any(f.startswith("readme") for f in file_names),
            "has_contributing": "contributing.md" in file_names,
            "has_license": any(f.startswith("license") for f in file_names),
            "has_tests": bool(
                {"test", "tests", "__tests__", "spec", "specs"} & dir_names
                or any("test" in f for f in file_names if f.endswith((".py", ".js", ".ts")))
            ),
            "has_ci": bool(tech_stack.get("ci_cd")),
            "has_linting": bool(tech_stack.get("linting")) or any(
                f in file_names for f in [".eslintrc", ".eslintrc.js", ".eslintrc.json", "eslint.config.js",
                                           ".prettierrc", "ruff.toml", ".flake8", "pylintrc"]
            ),
            "has_types": any(f.endswith((".ts", ".tsx")) for f in files) or "py.typed" in file_names,
            "has_docker": "dockerfile" in file_names,
            "has_env_example": ".env.example" in file_names or ".env.sample" in file_names,
            "has_gitignore": ".gitignore" in file_names,
        }
        
        # Score calculation (each dimension 0-100)
        documentation = self._score_documentation(root, badges)
        testing = self._score_testing(root, badges, files)
        code_structure = self._score_structure(root, files)
        dependency_health = self._score_dependencies(root, file_names)
        ci_cd = self._score_ci_cd(badges, tech_stack)
        security = self._score_security(root, files, badges)
        
        breakdown = {
            "documentation": documentation,
            "testing": testing,
            "code_structure": code_structure,
            "dependency_health": dependency_health,
            "ci_cd": ci_cd,
            "security": security
        }
        
        overall = round(sum(breakdown.values()) / len(breakdown))
        
        return {
            "overall": overall,
            "breakdown": breakdown,
            "badges": badges
        }
    
    def _score_documentation(self, root: Path, badges: dict) -> int:
        score = 0
        if badges["has_readme"]:
            score += 40
            # Check README length
            try:
                readme = next(root.glob("README*"))
                content = readme.read_text(errors="ignore")
                if len(content) > 500: score += 15
                if len(content) > 2000: score += 10
                # Check for sections
                if "## " in content: score += 10  # Has headers
                if "```" in content: score += 5    # Has code blocks
            except (StopIteration, Exception):
                pass
        if badges["has_contributing"]: score += 10
        if badges["has_license"]: score += 10
        return min(score, 100)
    
    def _score_testing(self, root: Path, badges: dict, files: set) -> int:
        if not badges["has_tests"]:
            return 0
        score = 40  # Base for having tests
        test_files = [f for f in files if "test" in f.lower() or "spec" in f.lower()]
        source_files = [f for f in files if f.endswith((".py", ".js", ".ts", ".tsx", ".jsx"))]
        if source_files:
            ratio = len(test_files) / len(source_files)
            score += min(int(ratio * 200), 40)  # Up to 40 more for good ratio
        # CI running tests
        if badges["has_ci"]: score += 20
        return min(score, 100)
    
    def _score_structure(self, root: Path, files: set) -> int:
        score = 50  # Base
        dirs = {Path(f).parts[0] for f in files if "/" in f}
        # Common good structure indicators
        if "src" in dirs or "lib" in dirs or "app" in dirs: score += 15
        if "docs" in dirs: score += 10
        if "scripts" in dirs or "bin" in dirs: score += 5
        if len(dirs) > 2 and len(dirs) < 20: score += 10  # Not flat, not too fragmented
        # Check for entry point clarity
        entry_files = {"index.ts", "index.js", "main.py", "app.py", "main.go", "main.rs"}
        if any(Path(f).name in entry_files for f in files): score += 10
        return min(score, 100)
    
    def _score_dependencies(self, root: Path, file_names: set) -> int:
        score = 50
        if "package-lock.json" in file_names or "yarn.lock" in file_names or "pnpm-lock.yaml" in file_names:
            score += 20  # Locked dependencies
        if "requirements.txt" in file_names or "pyproject.toml" in file_names:
            score += 15
        if ".nvmrc" in file_names or ".node-version" in file_names or ".python-version" in file_names:
            score += 15  # Pinned runtime version
        return min(score, 100)
    
    def _score_ci_cd(self, badges: dict, tech_stack: dict) -> int:
        score = 0
        if badges["has_ci"]: score += 50
        if len(tech_stack.get("ci_cd", [])) > 0: score += 20
        if badges["has_docker"]: score += 15
        if badges["has_linting"]: score += 15
        return min(score, 100)
    
    def _score_security(self, root: Path, files: set, badges: dict) -> int:
        score = 50
        if badges["has_gitignore"]: score += 15
        if badges["has_env_example"]: score += 15
        # Check for .env files committed (bad)
        if any(f.endswith(".env") and not f.endswith(".example") and not f.endswith(".sample") for f in files):
            score -= 30
        # Check for common secret patterns in files (simplified)
        return max(min(score, 100), 0)
```

#### prompts/analysis_prompts.py
```python
ARCHITECTURE_PROMPT = """You are an expert software architect analyzing a codebase. Based on the repository structure, tech stack, and key file contents provided, give a concise architecture analysis.

Your response should be in Markdown and include:

1. **Architecture Pattern** — What architectural pattern does this project follow? (Monorepo, MVC, Microservices, Layered, Plugin-based, etc.)
2. **Core Components** — What are the main modules/packages and what does each do? (3-5 bullet points)
3. **Data Flow** — How does data flow through the application? (request → processing → response)
4. **Key Design Decisions** — What notable design decisions can you observe? (2-3 points)

Keep it concise and actionable. Maximum 400 words. Use specific file/folder names from the repo."""

QUALITY_PROMPT = """You are a senior code reviewer assessing codebase quality. Based on the repository data provided, give a brief quality assessment.

Your response should be in Markdown and include:

1. **Strengths** — What does this codebase do well? (2-3 points)
2. **Concerns** — What potential issues do you see? (2-3 points)
3. **Code Organization** — How well is the code organized?

Keep it concise. Maximum 300 words. Be specific, reference actual files/patterns."""

ONBOARDING_PROMPT = """You are helping a new developer onboard to this codebase. Based on the repository structure provided, create a brief onboarding guide.

Your response should be in Markdown and include:

1. **Start Here** — The first 3-5 files a new developer should read, in order, with a one-line explanation of why
2. **Key Concepts** — 2-3 core concepts/patterns they need to understand
3. **Development Workflow** — How to get started (based on available scripts/configs)

Keep it concise and practical. Maximum 300 words."""

SECURITY_PROMPT = """You are a security engineer reviewing a codebase. Based on the repository structure and file contents, identify potential security concerns.

Your response should be in Markdown:

1. **Observations** — What security practices are in place? (positive and negative)
2. **Potential Concerns** — Any patterns that could be security risks? (2-3 max)
3. **Recommendations** — Quick wins for improving security posture

Be balanced — note both good practices and concerns. Maximum 250 words. Do NOT fabricate issues."""

SUGGESTIONS_PROMPT = """You are a tech lead suggesting improvements for this codebase. Based on the analysis provided, suggest concrete improvements.

Your response should be in Markdown:

1. **Quick Wins** — 2-3 improvements that could be made quickly
2. **Medium-term** — 1-2 improvements that would take more effort but add significant value
3. **Architecture Evolution** — 1 suggestion for how the architecture could evolve

Be specific and actionable. Maximum 300 words."""

COMPARISON_PROMPT = """You are comparing two codebases. Given the summaries of Repo A and Repo B, provide a concise comparison.

Format your response as Markdown:
1. **Overall Assessment** — One paragraph comparing the two
2. **Repo A Advantages** — 2-3 points
3. **Repo B Advantages** — 2-3 points
4. **Recommendation** — Which repo is better structured and why?

Maximum 300 words. Be objective and specific."""
```

### 5.3 SSE Implementation

```python
# routers/stream.py
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import asyncio
import json

router = APIRouter()

# In-memory store for analysis state
analyses: dict[str, dict] = {}

@router.get("/api/stream/{analysis_id}")
async def stream_analysis(analysis_id: str):
    """SSE endpoint that streams analysis events."""
    
    async def event_generator():
        if analysis_id not in analyses:
            yield f"data: {json.dumps({'type': 'error', 'message': 'Analysis not found'})}\n\n"
            return
        
        analysis = analyses[analysis_id]
        event_queue: asyncio.Queue = analysis["event_queue"]
        
        while True:
            try:
                event = await asyncio.wait_for(event_queue.get(), timeout=300)
                yield f"data: {json.dumps(event)}\n\n"
                
                if event["type"] in ("complete", "error"):
                    break
            except asyncio.TimeoutError:
                yield f"data: {json.dumps({'type': 'heartbeat'})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
```

### 5.4 Analysis Orchestrator

```python
# services/orchestrator.py
import asyncio
import uuid
from .github_service import GitHubService
from .file_analyzer import FileAnalyzer
from .dependency_parser import DependencyParser
from .ai_analyzer import AIAnalyzer
from .quality_scorer import QualityScorer
from .tech_detector import TechDetector

class AnalysisOrchestrator:
    """Coordinates the full analysis pipeline and emits SSE events."""
    
    def __init__(self, github_service, file_analyzer, dep_parser, ai_analyzer, quality_scorer, tech_detector):
        self.github = github_service
        self.files = file_analyzer
        self.deps = dep_parser
        self.ai = ai_analyzer
        self.quality = quality_scorer
        self.tech = tech_detector
    
    async def run(self, repo_url: str, event_queue: asyncio.Queue, branch: str = None):
        """Run full analysis pipeline, emitting events to queue."""
        repo_path = None
        
        try:
            # Phase 1: Clone
            await event_queue.put({"type": "status", "phase": "cloning", "message": "Cloning repository...", "progress": 5})
            owner, repo_name = self.github.parse_github_url(repo_url)
            metadata = await self.github.fetch_repo_metadata(owner, repo_name)
            repo_path = self.github.clone_repo(repo_url, branch or metadata["default_branch"])
            await event_queue.put({"type": "status", "phase": "cloned", "message": "Repository cloned", "progress": 15, "metadata": metadata})
            
            # Phase 2: File Analysis
            await event_queue.put({"type": "status", "phase": "analyzing_files", "message": "Analyzing file structure...", "progress": 20})
            file_tree = self.files.build_file_tree(repo_path)
            await event_queue.put({"type": "file_tree", "data": file_tree})
            
            stats = self.files.get_language_stats(repo_path)
            await event_queue.put({"type": "stats", "data": stats})
            await event_queue.put({"type": "status", "phase": "files_done", "progress": 35})
            
            # Phase 3: Tech Stack Detection
            tech_stack = self.tech.detect(repo_path)
            await event_queue.put({"type": "tech_stack", "data": tech_stack})
            await event_queue.put({"type": "status", "phase": "tech_done", "progress": 40})
            
            # Phase 4: Dependency Parsing
            await event_queue.put({"type": "status", "phase": "parsing_deps", "message": "Parsing dependencies...", "progress": 45})
            dependencies = self.deps.parse_dependencies(repo_path)
            await event_queue.put({"type": "dependencies", "data": dependencies})
            await event_queue.put({"type": "status", "phase": "deps_done", "progress": 55})
            
            # Phase 5: AI Analysis (streamed sections)
            # Build context for AI
            repo_context = self._build_repo_context(repo_path)
            file_tree_summary = self._summarize_tree(file_tree, max_depth=3)
            
            sections = ["architecture", "quality", "onboarding", "security", "suggestions"]
            progress_per_section = 8  # ~40% of progress bar for AI
            
            for i, section in enumerate(sections):
                await event_queue.put({
                    "type": "status",
                    "phase": f"ai_{section}",
                    "message": f"AI analyzing: {section}...",
                    "progress": 55 + (i * progress_per_section)
                })
                
                full_content = ""
                async for chunk in self.ai.analyze_section(section, repo_context, file_tree_summary, tech_stack, stats):
                    full_content += chunk
                    await event_queue.put({
                        "type": "ai_chunk",
                        "section": section,
                        "content": chunk
                    })
                
                await event_queue.put({
                    "type": "ai_section_complete",
                    "section": section,
                    "data": {
                        "title": section.replace("_", " ").title(),
                        "content": full_content
                    }
                })
            
            # Phase 6: Quality Score
            await event_queue.put({"type": "status", "phase": "scoring", "message": "Calculating quality score...", "progress": 95})
            quality_score = self.quality.score(repo_path, tech_stack)
            await event_queue.put({"type": "quality_score", "data": quality_score})
            
            # Done
            await event_queue.put({"type": "complete", "analysis_id": "...", "progress": 100})
        
        except Exception as e:
            await event_queue.put({"type": "error", "message": str(e)})
        
        finally:
            if repo_path:
                self.github.cleanup(repo_path)
    
    def _build_repo_context(self, repo_path: str, max_files: int = 15, max_chars: int = 30000) -> str:
        """
        Read key files to provide context to GPT-4o.
        Prioritize: README, config files, entry points, then by importance.
        """
        from pathlib import Path
        
        root = Path(repo_path)
        priority_files = [
            "README.md", "readme.md", "package.json", "pyproject.toml",
            "tsconfig.json", "next.config.js", "next.config.ts",
            "src/index.ts", "src/index.js", "src/app.ts", "src/app.js",
            "app/layout.tsx", "app/page.tsx",
            "main.py", "app.py", "manage.py",
            "docker-compose.yml", "Dockerfile",
            ".github/workflows/ci.yml",
        ]
        
        context_parts = []
        total_chars = 0
        
        for pf in priority_files:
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
    
    def _summarize_tree(self, tree: dict, max_depth: int = 3, current_depth: int = 0) -> str:
        """Convert file tree to indented text for AI context."""
        if current_depth >= max_depth:
            return ""
        
        indent = "  " * current_depth
        result = f"{indent}{tree['name']}/"  if tree["type"] == "directory" else f"{indent}{tree['name']}"
        lines = [result]
        
        if tree["type"] == "directory":
            for child in tree.get("children", [])[:20]:  # Limit children shown
                child_text = self._summarize_tree(child, max_depth, current_depth + 1)
                if child_text:
                    lines.append(child_text)
            if len(tree.get("children", [])) > 20:
                lines.append(f"{indent}  ... ({len(tree['children']) - 20} more)")
        
        return "\n".join(lines)
```

### 5.5 Environment Variables
```env
# .env
OPENAI_API_KEY=sk-...
GITHUB_TOKEN=ghp_...         # Optional, increases rate limit
HOST=0.0.0.0
PORT=8000
MAX_REPO_SIZE_MB=500          # Skip repos larger than this
CLONE_TIMEOUT_SECONDS=120
MAX_FILES_FOR_DEPS=500
AI_MODEL=gpt-4o
```

### 5.6 requirements.txt
```
fastapi==0.109.0
uvicorn[standard]==0.27.0
httpx==0.26.0
openai==1.12.0
python-dotenv==1.0.0
pydantic==2.6.0
```

---

## 6. Frontend Specification

### 6.1 Page Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout: dark theme, fonts, metadata
│   ├── page.tsx                # Landing / Analyze page (main)
│   ├── explore/
│   │   └── [id]/
│   │       └── page.tsx        # Full exploration view for analyzed repo
│   ├── compare/
│   │   └── page.tsx            # Compare two repos
│   └── globals.css
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Logo + nav links
│   │   ├── Footer.tsx          # Minimal footer
│   │   └── ProgressBar.tsx     # Global analysis progress bar
│   │
│   ├── analyze/
│   │   ├── URLInput.tsx        # GitHub URL input with validation
│   │   ├── AnalysisStream.tsx  # SSE consumer, renders sections as they arrive
│   │   ├── RepoMetadata.tsx    # Stars, forks, language, description
│   │   └── AnalysisSection.tsx # Single AI section with streaming text
│   │
│   ├── explore/
│   │   ├── FileTreeGraph.tsx   # React Flow interactive file tree
│   │   ├── DependencyGraph.tsx # React Flow dependency visualization
│   │   ├── LanguagePieChart.tsx    # Recharts pie chart
│   │   ├── QualityRadar.tsx    # Recharts radar chart (6 dimensions)
│   │   ├── QualityBadges.tsx   # Badge grid (README ✓, Tests ✓, etc.)
│   │   ├── TechStackDisplay.tsx # Visual tech stack cards
│   │   └── ScoreGauge.tsx      # Animated overall score display
│   │
│   ├── compare/
│   │   ├── CompareInput.tsx    # Two URL inputs side by side
│   │   ├── CompareRadar.tsx    # Overlapping radar charts
│   │   └── CompareTable.tsx    # Metric comparison table
│   │
│   └── ui/
│       ├── LoadingPulse.tsx    # Skeleton/pulse loading animation
│       ├── ErrorAlert.tsx
│       ├── Badge.tsx           # Reusable badge component
│       └── Card.tsx            # Reusable card wrapper
│
├── hooks/
│   ├── useSSE.ts              # Custom hook for SSE connection
│   ├── useAnalysis.ts         # Analysis state management
│   └── useHistory.ts          # LocalStorage analysis history
│
├── lib/
│   ├── api.ts                 # API client functions
│   ├── types.ts               # TypeScript interfaces
│   ├── constants.ts           # Colors, labels, config
│   └── utils.ts               # Helpers (URL validation, formatters)
│
└── stores/
    └── analysisStore.ts       # Zustand store for analysis state (optional, can use useState)
```

### 6.2 Key Component Specifications

#### URLInput.tsx
```
- GitHub URL text input with real-time validation
- Regex: ^https?:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$
- "Analyze" button with loading state
- Recent analyses dropdown (from localStorage)
- Placeholder: "https://github.com/vercel/next.js"
```

#### useSSE.ts — Custom SSE Hook
```typescript
interface UseSSEOptions {
    onFileTree: (data: FileTree) => void;
    onStats: (data: LanguageStats) => void;
    onTechStack: (data: TechStack) => void;
    onDependencies: (data: DependencyGraph) => void;
    onAIChunk: (section: string, content: string) => void;
    onAISectionComplete: (section: string, data: AISection) => void;
    onQualityScore: (data: QualityScore) => void;
    onProgress: (progress: number, message: string) => void;
    onComplete: () => void;
    onError: (message: string) => void;
}

function useSSE(streamUrl: string | null, options: UseSSEOptions) {
    // Creates EventSource connection
    // Parses each SSE event and routes to appropriate callback
    // Handles reconnection and cleanup
    // Returns: { isConnected, disconnect }
}
```

#### FileTreeGraph.tsx (React Flow)
```
- Render file tree as interactive node graph
- Nodes: folders (blue) and files (colored by language)
- Collapsible folder nodes
- Node size proportional to file size
- Click node → show file info panel
- Zoom/pan controls
```

#### DependencyGraph.tsx (React Flow)
```
- Nodes: source files, colored by directory/module
- Edges: import relationships with arrows
- Force-directed layout
- Click node → highlight all connections
- Filter by directory/module
- Node size = number of lines
```

#### QualityRadar.tsx (Recharts)
```
- 6-axis radar chart:
  - Documentation
  - Testing
  - Code Structure
  - Dependency Health
  - CI/CD
  - Security
- Filled area with opacity
- Score labels on each axis
- Overall score in center
```

#### AnalysisStream.tsx
```
- Receives SSE events from useSSE hook
- Renders AI sections sequentially as they stream in
- Each section: collapsible card with streaming markdown
- Typewriter effect for streaming text
- Section icons: 🏗️ Architecture, 📊 Quality, 🚀 Onboarding, 🔒 Security, 💡 Suggestions
```

### 6.3 Page Flows

#### Main Analyze Page (/)
```
State: IDLE
┌──────────────────────────────────────────────────┐
│  🔍 RepoLens                                     │
│                                                   │
│  ┌─────────────────────────────────┐ ┌─────────┐ │
│  │ https://github.com/...          │ │ Analyze │ │
│  └─────────────────────────────────┘ └─────────┘ │
│                                                   │
│  Recent: vercel/next.js • facebook/react          │
│                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ 50K+     │ │  Real-   │ │   AI     │          │
│  │ Files    │ │  time    │ │  Powered │          │
│  │ Support  │ │  Stream  │ │  Analysis│          │
│  └──────────┘ └──────────┘ └──────────┘          │
└──────────────────────────────────────────────────┘

State: ANALYZING (SSE streaming)
┌──────────────────────────────────────────────────┐
│  Analyzing vercel/next.js...                      │
│  ████████████████░░░░░░░░  65%                    │
│                                                   │
│  ┌─ Repo Info ──────────────────────────────────┐ │
│  │ ⭐ 124k  🍴 26k  TypeScript  MIT License     │ │
│  └──────────────────────────────────────────────┘ │
│                                                   │
│  ┌─ Language Stats ──────┐  ┌─ Tech Stack ─────┐ │
│  │ [PIE CHART]           │  │ Next.js React    │ │
│  │ TS 62% JS 23% CSS 6% │  │ Jest Playwright  │ │
│  └───────────────────────┘  │ GitHub Actions   │ │
│                              │ Docker pnpm      │ │
│  ┌─ 🏗️ Architecture ────┐   └──────────────────┘ │
│  │ This repository foll  │                        │
│  │ ows a monorepo patte  │  ← streaming text      │
│  │ rn with...█           │                        │
│  └───────────────────────┘                        │
│                                                   │
│  ┌─ 📊 Quality ─────────┐                        │
│  │ ⏳ Waiting...         │                        │
│  └───────────────────────┘                        │
└──────────────────────────────────────────────────┘

State: COMPLETE
┌──────────────────────────────────────────────────┐
│  vercel/next.js — Analysis Complete               │
│  ┌────────┐ ┌────────┐ ┌──────────────────────┐  │
│  │Explore │ │Compare │ │ Share Analysis Link  │  │
│  └────────┘ └────────┘ └──────────────────────┘  │
│                                                   │
│  Overall Quality Score: 78/100 [GAUGE]            │
│                                                   │
│  [All sections expanded with full content]        │
│  [Quality radar chart]                            │
│  [Quality badges grid]                            │
└──────────────────────────────────────────────────┘
```

#### Explore Page (/explore/[id])
```
┌──────────────────────────────────────────────────┐
│  vercel/next.js — Explorer                        │
│                                                   │
│  [File Tree] [Dependencies] [AI Analysis] tabs    │
│                                                   │
│  ┌──────────────────────────────────────────────┐ │
│  │                                              │ │
│  │         [REACT FLOW INTERACTIVE GRAPH]       │ │
│  │                                              │ │
│  │    Zoom / Pan / Click nodes for details      │ │
│  │                                              │ │
│  └──────────────────────────────────────────────┘ │
│                                                   │
│  ┌─ Selected Node ──────────────────────────────┐ │
│  │ src/server/router.ts  │  245 lines  │  TS   │ │
│  │ Imports: 8  │  Imported by: 12               │ │
│  └──────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

#### Compare Page (/compare)
```
┌──────────────────────────────────────────────────┐
│  Compare Repositories                             │
│                                                   │
│  ┌──────────────────┐  VS  ┌──────────────────┐  │
│  │ github.com/...   │      │ github.com/...   │  │
│  └──────────────────┘      └──────────────────┘  │
│              [ Compare ]                          │
│                                                   │
│  ┌──────────────────────────────────────────────┐ │
│  │         [OVERLAPPING RADAR CHART]            │ │
│  │     Repo A (blue) vs Repo B (green)          │ │
│  └──────────────────────────────────────────────┘ │
│                                                   │
│  Documentation:  ████████ 85  vs  ██████ 78       │
│  Testing:        ██████ 72   vs  ████████ 88      │
│  Structure:      ███████ 80  vs  ███████ 82       │
│  Dependencies:   ██████ 75   vs  ██████ 70        │
│  CI/CD:          █████████ 90 vs ████████ 85      │
│  Security:       █████ 65    vs  ██████ 72        │
│                                                   │
│  AI Comparison Summary:                           │
│  [Markdown content]                               │
└──────────────────────────────────────────────────┘
```

### 6.4 Color Scheme & Design Tokens

```typescript
// lib/constants.ts
export const COLORS = {
    // Base
    bg: {
        primary: "#030712",    // gray-950
        card: "#111827",       // gray-900
        cardHover: "#1f2937",  // gray-800
    },
    border: {
        default: "#1f2937",    // gray-800
        hover: "#374151",      // gray-700
    },
    text: {
        primary: "#f9fafb",    // gray-50
        secondary: "#9ca3af",  // gray-400
        muted: "#6b7280",      // gray-500
    },
    
    // Accent
    accent: {
        blue: "#3b82f6",
        purple: "#8b5cf6",
        green: "#22c55e",
        amber: "#f59e0b",
        red: "#ef4444",
    },
    
    // Quality scores
    score: {
        excellent: "#22c55e",   // 80-100
        good: "#84cc16",        // 60-79
        average: "#f59e0b",     // 40-59
        poor: "#ef4444",        // 0-39
    },
    
    // Language colors (matching GitHub)
    languages: {
        TypeScript: "#3178c6",
        JavaScript: "#f1e05a",
        Python: "#3572A5",
        Java: "#b07219",
        Go: "#00ADD8",
        Rust: "#dea584",
        Ruby: "#701516",
        CSS: "#563d7c",
        HTML: "#e34c26",
        Shell: "#89e051",
        Other: "#6b7280",
    }
};
```

---

## 7. Implementation Plan (5 Days)

### Day 1: Backend Foundation
```
Morning:
- [ ] Initialize FastAPI project with structure from 5.1
- [ ] Implement config.py with environment variables
- [ ] Implement GitHubService (clone, metadata, URL parsing)
- [ ] Implement FileAnalyzer (file tree, language stats)
- [ ] Test with a real repo locally

Afternoon:
- [ ] Implement TechDetector
- [ ] Implement DependencyParser (JS/TS + Python imports)
- [ ] Implement QualityScorer
- [ ] Test all services individually
```

### Day 2: AI + SSE Streaming
```
Morning:
- [ ] Implement AIAnalyzer with streaming
- [ ] Write all prompt templates (analysis_prompts.py)
- [ ] Implement SSE endpoint and event system
- [ ] Implement AnalysisOrchestrator (ties everything together)

Afternoon:
- [ ] Implement POST /api/analyze endpoint
- [ ] Implement GET /api/stream/{id} SSE endpoint
- [ ] Implement GET /api/repo/{id} endpoint
- [ ] Test full pipeline: URL → clone → analyze → stream
- [ ] Test with 3-4 different repos (small, medium, large)
```

### Day 3: Frontend Core
```
Morning:
- [ ] Initialize Next.js 14 project with Tailwind
- [ ] Build layout: Header, dark theme, responsive grid
- [ ] Build URLInput component with validation
- [ ] Implement useSSE custom hook
- [ ] Build AnalysisStream component (sections render as they arrive)

Afternoon:
- [ ] Build RepoMetadata display
- [ ] Build LanguagePieChart (Recharts)
- [ ] Build TechStackDisplay
- [ ] Build AnalysisSection with markdown rendering + streaming effect
- [ ] Build ProgressBar component
- [ ] Connect frontend to backend SSE stream
- [ ] Test end-to-end: input URL → see streaming results
```

### Day 4: Visualizations + Features
```
Morning:
- [ ] Install React Flow, build FileTreeGraph
- [ ] Build DependencyGraph with force-directed layout
- [ ] Add node click interactions and info panel
- [ ] Build QualityRadar chart (Recharts)

Afternoon:
- [ ] Build QualityBadges grid
- [ ] Build ScoreGauge animation
- [ ] Build Explore page with tab navigation
- [ ] Implement Compare page (UI + API integration)
- [ ] Implement useHistory hook (localStorage)
- [ ] Add recent analyses to landing page
```

### Day 5: Polish + Deploy
```
Morning:
- [ ] Error handling across all components
- [ ] Loading skeletons and states
- [ ] Empty states
- [ ] Mobile responsiveness
- [ ] Edge cases: private repos, empty repos, huge repos

Afternoon:
- [ ] Deploy backend to Railway
- [ ] Deploy frontend to Vercel
- [ ] Configure CORS and environment variables
- [ ] Write README with screenshots/GIF
- [ ] Record short demo video
- [ ] Final testing with 5+ repos
```

---

## 8. Claude Code Development Prompts

Use these prompts sequentially with Claude Code. Each prompt references specific PRD sections.

### Prompt 1: Project Setup
```
Initialize the RepoLens project with two directories:

1. `backend/` - FastAPI Python project:
   - Create the folder structure from PRD section 5.1
   - Set up main.py with FastAPI app, CORS middleware (allow all origins for dev), and health endpoint
   - Create config.py reading from .env (OPENAI_API_KEY, GITHUB_TOKEN, HOST, PORT)
   - Create requirements.txt from PRD section 5.6
   - Create .env.example with all required variables

2. `frontend/` - Next.js 14 project:
   - Initialize with: npx create-next-app@latest frontend --typescript --tailwind --app --src-dir
   - Create the folder structure from PRD section 6.1
   - Set up dark theme in globals.css (bg-gray-950 base)
   - Create lib/constants.ts with the color scheme from PRD section 6.4
   - Create lib/types.ts with TypeScript interfaces for all API response types from PRD section 4
```

### Prompt 2: Backend Services
```
Implement all backend services following PRD section 5.2:

1. services/github_service.py - GitHubService class with:
   - fetch_repo_metadata() using httpx async
   - clone_repo() with shallow clone (--depth 1)
   - cleanup() to remove temp dirs
   - parse_github_url() static method

2. services/file_analyzer.py - FileAnalyzer class with:
   - build_file_tree() returning nested dict
   - get_language_stats() counting files and lines per language
   - Use LANGUAGE_MAP and SKIP_DIRS from PRD

3. services/dependency_parser.py - DependencyParser class with:
   - parse_dependencies() returning {nodes, edges} for React Flow
   - Support JS/TS (import/require) and Python (from/import)
   - _resolve_import() to map imports to actual file paths

4. services/tech_detector.py - TechDetector class with:
   - detect() that checks config files for frameworks, testing, linting, CI/CD, etc.
   - Follow the detection logic from PRD

5. services/quality_scorer.py - QualityScorer class with:
   - score() returning overall + breakdown + badges
   - All sub-scoring methods from PRD

Write unit tests for each service using pytest.
```

### Prompt 3: AI Analysis + SSE
```
Implement the AI analysis pipeline and SSE streaming:

1. prompts/analysis_prompts.py - All 6 prompt templates from PRD section 5.2

2. services/ai_analyzer.py - AIAnalyzer class with:
   - analyze_section() that streams GPT-4o responses
   - compare_repos() for comparison summary
   - Use openai AsyncOpenAI client

3. services/orchestrator.py - AnalysisOrchestrator class from PRD section 5.4:
   - run() method that executes the full pipeline
   - Emits SSE events to an asyncio.Queue at each phase
   - Includes _build_repo_context() and _summarize_tree() helpers

4. routers/stream.py - SSE endpoint from PRD section 5.3:
   - GET /api/stream/{analysis_id} returning StreamingResponse
   - Event generator consuming from asyncio.Queue

5. routers/analyze.py:
   - POST /api/analyze accepting repo_url
   - Creates analysis_id, starts orchestrator in background task
   - Returns analysis_id and stream_url

6. routers/repo.py:
   - GET /api/repo/{analysis_id} returning cached results

Test the full pipeline by running the server and calling POST /api/analyze with a real GitHub URL.
```

### Prompt 4: Frontend - Landing + SSE
```
Build the main analyze page and SSE integration:

1. hooks/useSSE.ts - Custom hook from PRD section 6.2:
   - Connect to SSE stream URL
   - Parse events and route to callbacks
   - Handle reconnection and cleanup

2. components/analyze/URLInput.tsx:
   - GitHub URL input with regex validation
   - Analyze button with loading state
   - Placeholder: "https://github.com/vercel/next.js"

3. components/analyze/AnalysisStream.tsx:
   - Consumes useSSE hook
   - Renders sections sequentially as they stream
   - Uses AnalysisSection for each AI section

4. components/analyze/AnalysisSection.tsx:
   - Card with section title and icon
   - Streaming markdown text with typewriter effect
   - Collapsible when complete

5. components/analyze/RepoMetadata.tsx:
   - Display stars, forks, language, description, license

6. components/layout/ProgressBar.tsx:
   - Animated progress bar at top of page
   - Updates from SSE progress events

7. app/page.tsx:
   - Main landing page combining URLInput + AnalysisStream
   - State management for analysis flow (idle → analyzing → complete)

Use the dark theme colors from PRD section 6.4. Use react-markdown for rendering AI output.
```

### Prompt 5: Frontend - Visualizations
```
Build the visualization components:

1. Install dependencies: npm install reactflow recharts react-markdown

2. components/explore/LanguagePieChart.tsx:
   - Recharts PieChart with language distribution
   - Use language colors from PRD constants
   - Show percentage labels

3. components/explore/QualityRadar.tsx:
   - Recharts RadarChart with 6 axes
   - Filled area with blue accent color
   - Score labels on each axis

4. components/explore/QualityBadges.tsx:
   - Grid of badge cards (README ✓, Tests ✓, Docker ✓, etc.)
   - Green check / red X for each
   - Clean grid layout

5. components/explore/ScoreGauge.tsx:
   - Circular gauge showing 0-100 score
   - Animated on load
   - Color changes based on score range

6. components/explore/TechStackDisplay.tsx:
   - Tech stack items as labeled tags/chips
   - Grouped by category (Languages, Frameworks, Testing, etc.)

7. components/explore/FileTreeGraph.tsx:
   - React Flow graph rendering file tree
   - Folder nodes (blue) and file nodes (colored by language)
   - Collapsible folders
   - Click to see file info

8. components/explore/DependencyGraph.tsx:
   - React Flow with force-directed layout
   - Edges showing import relationships
   - Colored by directory group

9. app/explore/[id]/page.tsx:
   - Tab navigation: File Tree | Dependencies | AI Analysis
   - Fetch cached analysis data from GET /api/repo/{id}
   - Render appropriate graph/content per tab
```

### Prompt 6: Compare + History + Polish
```
Build remaining features and polish:

1. POST /api/compare backend endpoint from PRD section 4.4

2. components/compare/CompareInput.tsx:
   - Two URL inputs side by side
   - Or select from analysis history

3. components/compare/CompareRadar.tsx:
   - Overlapping radar charts (Repo A blue, Repo B green)

4. components/compare/CompareTable.tsx:
   - Side-by-side metric comparison with winner indicators

5. app/compare/page.tsx:
   - Full compare page layout

6. hooks/useHistory.ts:
   - Save/load analyzed repos from localStorage
   - Max 10 entries, ordered by recency

7. Polish:
   - Add loading skeletons (LoadingPulse component)
   - Error handling and ErrorAlert display
   - Empty states for no results
   - Mobile responsiveness (stack columns on small screens)
   - Page transitions and animations
```

### Prompt 7: Deploy
```
Prepare for deployment:

1. Backend (Railway):
   - Create Procfile: web: uvicorn main:app --host 0.0.0.0 --port $PORT
   - Ensure CORS allows the Vercel frontend domain
   - Add railway.json or nixpacks config if needed

2. Frontend (Vercel):
   - Create .env.local with NEXT_PUBLIC_API_URL pointing to Railway backend
   - Update all API calls to use the environment variable
   - Ensure SSE connection works cross-origin

3. Final checks:
   - Test with 5 different repos (small JS, large TS monorepo, Python, Go, mixed)
   - Verify SSE streaming works in production
   - Check error handling for private/nonexistent repos
   - Verify mobile responsiveness

4. README.md:
   - Project description and demo GIF
   - Features list
   - Tech stack
   - Local setup instructions
   - Architecture diagram (text-based)
   - Screenshots
```

---

## 9. Key Technical Decisions

| Decision | Choice | Rationale |
|---|---|---|
| SSE over WebSocket | SSE (EventSource) | Unidirectional (server→client) is all we need; simpler, auto-reconnect, works through proxies |
| React Flow over D3 | React Flow | React-native, better DX, built-in zoom/pan, easier to make interactive |
| Shallow clone | git clone --depth 1 | 10x faster, we don't need git history for analysis |
| In-memory cache | Python dict | MVP simplicity; Redis upgrade path clear for production |
| GPT-4o over GPT-4-turbo | GPT-4o | Faster, cheaper, same quality for code analysis tasks |
| Next.js App Router | App Router | Consistent with Efe's stack, file-based routing, layouts |
| No database | LocalStorage + in-memory | MVP scope; Supabase/PostgreSQL upgrade path for persistence |
| Recharts over Chart.js | Recharts | React-first, declarative, better for radar charts |
| FastAPI over Express | FastAPI | Python ecosystem for AI, async native, auto-docs, Pydantic |
| Max 15 files for AI context | Truncated context | GPT-4o context window management; prioritize key files |

---

## 10. README Template

```markdown
# 🔍 RepoLens — AI-Powered GitHub Repository Analyzer

> Paste any GitHub repo URL → Get an instant AI-generated architecture breakdown, code quality report, and interactive dependency graph.

[Live Demo](https://repolens.dev) • [Demo Video](link)

![RepoLens Screenshot](screenshot.png)

## ✨ Features

- **Real-time AI Analysis** — GPT-4o streams architecture insights as you watch
- **Interactive Dependency Graph** — Explore file relationships with React Flow
- **Code Quality Dashboard** — 6-dimension quality scoring with radar charts
- **Tech Stack Detection** — Auto-detect frameworks, testing, CI/CD, and more
- **Repo Comparison** — Compare two repositories side by side
- **Onboarding Guide** — AI-generated "read these files first" for any codebase

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, React Flow, Recharts |
| Backend | FastAPI, Python |
| AI | OpenAI GPT-4o (streaming) |
| Real-time | Server-Sent Events (SSE) |
| Deploy | Vercel + Railway |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- OpenAI API key
- GitHub token (optional, increases rate limit)

### Backend
\```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Fill in your API keys
uvicorn main:app --reload
\```

### Frontend
\```bash
cd frontend
npm install
cp .env.example .env.local  # Set API URL
npm run dev
\```

## 📐 Architecture

\```
Frontend (Next.js) ←→ SSE Stream ←→ Backend (FastAPI)
                                        │
                         ┌───────────────┼───────────────┐
                         │               │               │
                    GitHub API    File Analyzer    GPT-4o API
                    (clone)      (parse/analyze)  (AI insights)
\```

## 📸 Screenshots

[Analysis streaming] [Dependency graph] [Quality radar] [Compare view]

## 📝 License
MIT
```

---

## 11. Post-MVP Enhancements (Future Work)

These are NOT for the 5-day build but good to mention in README and interviews:

1. **Persistent storage** — PostgreSQL/Supabase for analysis history
2. **Share links** — Unique URLs for sharing analysis results
3. **GitHub OAuth** — Analyze private repos
4. **PR Analysis** — Compare two branches/PRs
5. **Webhook Integration** — Auto-analyze on push
6. **Export** — PDF report generation
7. **More languages** — Extend dependency parser (Go, Rust, Java imports)
8. **Caching layer** — Redis for repeated repo analyses
9. **Rate limiting** — API rate limiting with token bucket
10. **Batch analysis** — Analyze all repos of a GitHub org