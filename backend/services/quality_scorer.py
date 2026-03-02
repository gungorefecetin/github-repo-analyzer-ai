from pathlib import Path


class QualityScorer:
    """Calculate repository quality metrics."""

    def score(self, repo_path: str, tech_stack: dict) -> dict:
        root = Path(repo_path)
        files = set()
        for p in root.rglob("*"):
            if p.is_file():
                files.add(str(p.relative_to(root)))
        file_names = {Path(f).name.lower() for f in files}
        dir_names = set()
        for f in files:
            parts = Path(f).parts
            if len(parts) > 1:
                dir_names.add(parts[0])

        badges = {
            "has_readme": any(f.startswith("readme") for f in file_names),
            "has_contributing": "contributing.md" in file_names,
            "has_license": any(f.startswith("license") for f in file_names),
            "has_tests": bool(
                {"test", "tests", "__tests__", "spec", "specs"} & dir_names
                or any(
                    "test" in f
                    for f in file_names
                    if f.endswith((".py", ".js", ".ts"))
                )
            ),
            "has_ci": bool(tech_stack.get("ci_cd")),
            "has_linting": bool(tech_stack.get("linting")) or any(
                f in file_names
                for f in [
                    ".eslintrc", ".eslintrc.js", ".eslintrc.json", "eslint.config.js",
                    ".prettierrc", "ruff.toml", ".flake8", "pylintrc",
                ]
            ),
            "has_types": any(f.endswith((".ts", ".tsx")) for f in files) or "py.typed" in file_names,
            "has_docker": "dockerfile" in file_names,
            "has_env_example": ".env.example" in file_names or ".env.sample" in file_names,
            "has_gitignore": ".gitignore" in file_names,
        }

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
            "security": security,
        }

        overall = round(sum(breakdown.values()) / len(breakdown))

        return {
            "overall": overall,
            "breakdown": breakdown,
            "badges": badges,
        }

    def _score_documentation(self, root: Path, badges: dict) -> int:
        score = 0
        if badges["has_readme"]:
            score += 40
            try:
                readme = next(root.glob("README*"))
                content = readme.read_text(errors="ignore")
                if len(content) > 500:
                    score += 15
                if len(content) > 2000:
                    score += 10
                if "## " in content:
                    score += 10
                if "```" in content:
                    score += 5
            except (StopIteration, Exception):
                pass
        if badges["has_contributing"]:
            score += 10
        if badges["has_license"]:
            score += 10
        return min(score, 100)

    def _score_testing(self, root: Path, badges: dict, files: set) -> int:
        if not badges["has_tests"]:
            return 0
        score = 40
        test_files = [f for f in files if "test" in f.lower() or "spec" in f.lower()]
        source_files = [f for f in files if f.endswith((".py", ".js", ".ts", ".tsx", ".jsx"))]
        if source_files:
            ratio = len(test_files) / len(source_files)
            score += min(int(ratio * 200), 40)
        if badges["has_ci"]:
            score += 20
        return min(score, 100)

    def _score_structure(self, root: Path, files: set) -> int:
        score = 50
        dirs = set()
        for f in files:
            parts = Path(f).parts
            if len(parts) > 1:
                dirs.add(parts[0])
        if "src" in dirs or "lib" in dirs or "app" in dirs:
            score += 15
        if "docs" in dirs:
            score += 10
        if "scripts" in dirs or "bin" in dirs:
            score += 5
        if 2 < len(dirs) < 20:
            score += 10
        entry_files = {"index.ts", "index.js", "main.py", "app.py", "main.go", "main.rs"}
        if any(Path(f).name in entry_files for f in files):
            score += 10
        return min(score, 100)

    def _score_dependencies(self, root: Path, file_names: set) -> int:
        score = 50
        if "package-lock.json" in file_names or "yarn.lock" in file_names or "pnpm-lock.yaml" in file_names:
            score += 20
        if "requirements.txt" in file_names or "pyproject.toml" in file_names:
            score += 15
        if ".nvmrc" in file_names or ".node-version" in file_names or ".python-version" in file_names:
            score += 15
        return min(score, 100)

    def _score_ci_cd(self, badges: dict, tech_stack: dict) -> int:
        score = 0
        if badges["has_ci"]:
            score += 50
        if len(tech_stack.get("ci_cd", [])) > 0:
            score += 20
        if badges["has_docker"]:
            score += 15
        if badges["has_linting"]:
            score += 15
        return min(score, 100)

    def _score_security(self, root: Path, files: set, badges: dict) -> int:
        score = 50
        if badges["has_gitignore"]:
            score += 15
        if badges["has_env_example"]:
            score += 15
        if any(
            f.endswith(".env") and not f.endswith(".example") and not f.endswith(".sample")
            for f in files
        ):
            score -= 30
        return max(min(score, 100), 0)
