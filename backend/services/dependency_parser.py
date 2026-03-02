import re
from pathlib import Path
from typing import Dict, List, Optional


class DependencyParser:
    """Extract import/require relationships from source files."""

    # Import patterns per language
    PATTERNS = {
        "js": [
            re.compile(r'import\s+.*?\s+from\s+[\'\"](\.[\w/.-]+)[\'"]'),
            re.compile(r'import\s+[\'\"](\.[\w/.-]+)[\'"]'),
            re.compile(r'require\([\'\"](\.[\w/.-]+)[\'"]\)'),
        ],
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

    SKIP_PARTS = {"node_modules", ".git", "dist", "build", "__pycache__"}

    def parse_dependencies(self, repo_path: str, max_files: int = 500) -> dict:
        """
        Returns { nodes: [...], edges: [...] } for React Flow.
        Only includes local imports (starting with . or relative paths).
        """
        root = Path(repo_path)
        nodes: Dict[str, dict] = {}
        edges: List[dict] = []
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

            if any(skip in rel_path for skip in self.SKIP_PARTS):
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
                "language": ext,
            }

            # Extract imports
            try:
                content = path.read_text(errors="ignore")
                patterns = self.PATTERNS.get(parser_type, [])

                for pattern in patterns:
                    for match in pattern.finditer(content):
                        imported = match.group(1)
                        resolved = self._resolve_import(path, imported, root, parser_type)
                        if resolved and resolved != rel_path:
                            edges.append({
                                "source": rel_path,
                                "target": resolved,
                            })
            except Exception:
                continue

        return {
            "nodes": list(nodes.values()),
            "edges": edges,
        }

    def _resolve_import(
        self, source_file: Path, import_path: str, root: Path, parser_type: str
    ) -> Optional[str]:
        """Resolve a relative import to an actual file path."""
        if parser_type == "js":
            base_dir = source_file.parent
            target = (base_dir / import_path).resolve()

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
