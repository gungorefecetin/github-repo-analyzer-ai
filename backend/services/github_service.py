import re
import shutil
import subprocess
import tempfile
from typing import Optional, Tuple

import httpx


class GitHubService:
    def __init__(self, github_token: Optional[str] = None):
        self.token = github_token
        self.headers = {"Authorization": f"token {github_token}"} if github_token else {}

    async def fetch_repo_metadata(self, owner: str, repo: str) -> dict:
        """Fetch repo info from GitHub API."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.github.com/repos/{owner}/{repo}",
                headers=self.headers,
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
                "license": data.get("license", {}).get("spdx_id") if data.get("license") else None,
                "open_issues": data["open_issues_count"],
                "size_kb": data["size"],
            }

    def clone_repo(self, repo_url: str, branch: Optional[str] = None, timeout: int = 120) -> str:
        """
        Shallow clone repo to temp directory. Returns path.
        Uses --depth 1 for speed (we don't need git history).
        """
        temp_dir = tempfile.mkdtemp(prefix="repolens_")
        cmd = ["git", "clone", "--depth", "1"]
        if branch:
            cmd.extend(["--branch", branch])
        cmd.extend([repo_url, temp_dir])

        try:
            subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=True)
        except subprocess.CalledProcessError as e:
            shutil.rmtree(temp_dir, ignore_errors=True)
            raise RuntimeError(f"Failed to clone repository: {e.stderr.strip()}") from e
        except subprocess.TimeoutExpired:
            shutil.rmtree(temp_dir, ignore_errors=True)
            raise RuntimeError(f"Clone timed out after {timeout}s")

        return temp_dir

    def cleanup(self, repo_path: str) -> None:
        """Remove cloned repo."""
        shutil.rmtree(repo_path, ignore_errors=True)

    @staticmethod
    def parse_github_url(url: str) -> Tuple[str, str]:
        """Extract owner and repo name from GitHub URL."""
        match = re.search(r"github\.com[/:]([^/]+)/([^/.]+)", url)
        if not match:
            raise ValueError(f"Invalid GitHub URL: {url}")
        return match.group(1), match.group(2)
