from collections import defaultdict
from pathlib import Path

# File extension to language mapping
LANGUAGE_MAP = {
    ".py": "Python",
    ".js": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript React",
    ".jsx": "JavaScript React",
    ".java": "Java",
    ".go": "Go",
    ".rs": "Rust",
    ".rb": "Ruby",
    ".php": "PHP",
    ".cs": "C#",
    ".cpp": "C++",
    ".c": "C",
    ".swift": "Swift",
    ".kt": "Kotlin",
    ".scala": "Scala",
    ".html": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".md": "Markdown",
    ".sql": "SQL",
    ".sh": "Shell",
    ".dockerfile": "Docker",
    ".tf": "Terraform",
}

# Directories to skip during analysis
SKIP_DIRS = {
    "node_modules", ".git", "__pycache__", ".next", "dist",
    "build", "target", ".venv", "venv", "vendor", ".cache",
    "coverage", ".idea", ".vscode", "env",
}

# Skip files larger than 1MB
MAX_FILE_SIZE = 1_000_000


class FileAnalyzer:
    def build_file_tree(self, repo_path: str) -> dict:
        """Build a nested file tree structure."""
        root = Path(repo_path)
        return self._traverse(root, root)

    def _traverse(self, path: Path, root: Path) -> dict:
        if path.is_file():
            try:
                size = path.stat().st_size
            except OSError:
                size = 0
            return {
                "name": path.name,
                "type": "file",
                "path": str(path.relative_to(root)),
                "size": size,
                "language": LANGUAGE_MAP.get(path.suffix.lower(), "Other"),
                "extension": path.suffix.lower(),
            }

        children = []
        try:
            for child in sorted(path.iterdir()):
                if child.name in SKIP_DIRS or child.name.startswith("."):
                    continue
                children.append(self._traverse(child, root))
        except PermissionError:
            pass

        return {
            "name": path.name,
            "type": "directory",
            "path": str(path.relative_to(root)),
            "children": children,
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

        result = {}
        for lang, data in sorted(stats.items(), key=lambda x: x[1]["lines"], reverse=True):
            result[lang] = {
                **data,
                "percentage": round((data["lines"] / total_lines * 100), 1) if total_lines > 0 else 0,
            }

        return {
            "languages": result,
            "total_files": total_files,
            "total_lines": total_lines,
            "avg_file_size_lines": round(total_lines / total_files) if total_files > 0 else 0,
        }

    def _should_skip(self, path: Path, root: str) -> bool:
        """Check if file/directory should be skipped."""
        try:
            parts = path.relative_to(root).parts
        except ValueError:
            return True
        return any(part in SKIP_DIRS or part.startswith(".") for part in parts)
