import json
from pathlib import Path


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
            "cloud": [],
        }

        files = set()
        for p in root.rglob("*"):
            if p.is_file():
                files.add(str(p.relative_to(root)))
        file_names = {Path(f).name for f in files}

        # --- Package Managers & Languages ---
        if "package.json" in file_names:
            result["languages"].append("JavaScript/TypeScript")
            if "pnpm-lock.yaml" in file_names:
                result["package_manager"] = "pnpm"
            elif "yarn.lock" in file_names:
                result["package_manager"] = "yarn"
            elif "package-lock.json" in file_names:
                result["package_manager"] = "npm"

            # Parse package.json for frameworks, testing, linting
            try:
                pkg = json.loads((root / "package.json").read_text())
                deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}

                framework_map = {
                    "next": "Next.js", "react": "React", "vue": "Vue.js",
                    "angular": "Angular", "svelte": "Svelte", "express": "Express",
                    "fastify": "Fastify", "@nestjs": "NestJS", "nuxt": "Nuxt.js",
                    "gatsby": "Gatsby", "remix": "Remix", "astro": "Astro",
                }
                for key, name in framework_map.items():
                    if any(key in dep for dep in deps):
                        result["frameworks"].append(name)

                test_map = {
                    "jest": "Jest", "mocha": "Mocha", "vitest": "Vitest",
                    "playwright": "Playwright", "cypress": "Cypress",
                    "testing-library": "Testing Library",
                }
                for key, name in test_map.items():
                    if any(key in dep for dep in deps):
                        result["testing"].append(name)

                if any("eslint" in dep for dep in deps):
                    result["linting"].append("ESLint")
                if any("prettier" in dep for dep in deps):
                    result["linting"].append("Prettier")

            except Exception:
                pass

        # Python
        if "requirements.txt" in file_names or "pyproject.toml" in file_names or "setup.py" in file_names:
            result["languages"].append("Python")
            if result["package_manager"] is None:
                result["package_manager"] = "pip"

            for req_file in ["requirements.txt", "pyproject.toml"]:
                try:
                    content = (root / req_file).read_text().lower()
                    if "django" in content:
                        result["frameworks"].append("Django")
                    if "fastapi" in content:
                        result["frameworks"].append("FastAPI")
                    if "flask" in content:
                        result["frameworks"].append("Flask")
                    if "pytest" in content:
                        result["testing"].append("pytest")
                except Exception:
                    pass

        if "go.mod" in file_names:
            result["languages"].append("Go")
        if "Cargo.toml" in file_names:
            result["languages"].append("Rust")
        if "pom.xml" in file_names or "build.gradle" in file_names:
            result["languages"].append("Java")
            if "pom.xml" in file_names and result["package_manager"] is None:
                result["package_manager"] = "Maven"
            if "build.gradle" in file_names and result["package_manager"] is None:
                result["package_manager"] = "Gradle"

        # --- CI/CD ---
        if any(".github/workflows" in f for f in files):
            result["ci_cd"].append("GitHub Actions")
        if ".gitlab-ci.yml" in file_names:
            result["ci_cd"].append("GitLab CI")
        if "Jenkinsfile" in file_names:
            result["ci_cd"].append("Jenkins")
        first_parts = set()
        for f in files:
            parts = Path(f).parts
            if parts:
                first_parts.add(parts[0])
        if ".circleci" in first_parts:
            result["ci_cd"].append("CircleCI")

        # --- Containerization ---
        if "Dockerfile" in file_names or "dockerfile" in file_names:
            result["containerization"].append("Docker")
        if "docker-compose.yml" in file_names or "docker-compose.yaml" in file_names:
            result["containerization"].append("Docker Compose")
        if any("k8s" in f or "kubernetes" in f for f in files):
            result["containerization"].append("Kubernetes")

        # --- Database ---
        db_indicators = {
            "prisma": "Prisma", "sequelize": "Sequelize",
            "mongoose": "MongoDB", "typeorm": "TypeORM",
            "sqlalchemy": "SQLAlchemy", "redis": "Redis",
            "postgresql": "PostgreSQL", "mysql": "MySQL",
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

        # Deduplicate all lists
        for k, v in result.items():
            if isinstance(v, list):
                result[k] = list(dict.fromkeys(v))

        return result
