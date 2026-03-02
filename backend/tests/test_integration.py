"""
Integration test: clones a small real repo and runs all Day 1 services.
Run with: python tests/test_integration.py
"""
import asyncio
import json
import sys
import os

# Add parent dir to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.github_service import GitHubService
from services.file_analyzer import FileAnalyzer
from services.dependency_parser import DependencyParser
from services.tech_detector import TechDetector
from services.quality_scorer import QualityScorer


TEST_REPO_URL = "https://github.com/expressjs/express"


async def main():
    github = GitHubService()
    file_analyzer = FileAnalyzer()
    dep_parser = DependencyParser()
    tech_detector = TechDetector()
    quality_scorer = QualityScorer()

    # 1. Parse URL
    owner, repo_name = GitHubService.parse_github_url(TEST_REPO_URL)
    print(f"\n{'='*60}")
    print(f"Testing with: {owner}/{repo_name}")
    print(f"{'='*60}")

    # 2. Fetch metadata
    print("\n--- Repo Metadata ---")
    try:
        metadata = await github.fetch_repo_metadata(owner, repo_name)
        print(f"  Stars: {metadata['stars']:,}")
        print(f"  Forks: {metadata['forks']:,}")
        print(f"  Language: {metadata['language']}")
        print(f"  License: {metadata['license']}")
        print(f"  Default branch: {metadata['default_branch']}")
    except Exception as e:
        print(f"  Metadata fetch failed (expected without token): {e}")
        metadata = {"default_branch": "master"}

    # 3. Clone
    print("\n--- Cloning ---")
    repo_path = github.clone_repo(TEST_REPO_URL, metadata.get("default_branch"))
    print(f"  Cloned to: {repo_path}")

    try:
        # 4. File tree
        print("\n--- File Tree ---")
        tree = file_analyzer.build_file_tree(repo_path)
        child_count = len(tree.get("children", []))
        print(f"  Root children: {child_count}")
        for child in tree.get("children", [])[:8]:
            print(f"  {'  📁' if child['type'] == 'directory' else '  📄'} {child['name']}")
        if child_count > 8:
            print(f"  ... and {child_count - 8} more")

        # 5. Language stats
        print("\n--- Language Stats ---")
        stats = file_analyzer.get_language_stats(repo_path)
        print(f"  Total files: {stats['total_files']}")
        print(f"  Total lines: {stats['total_lines']:,}")
        print(f"  Avg file size: {stats['avg_file_size_lines']} lines")
        for lang, info in list(stats["languages"].items())[:5]:
            print(f"  {lang}: {info['files']} files, {info['lines']:,} lines ({info['percentage']}%)")

        # 6. Tech stack
        print("\n--- Tech Stack ---")
        tech = tech_detector.detect(repo_path)
        for key, value in tech.items():
            if value:
                print(f"  {key}: {value}")

        # 7. Dependencies
        print("\n--- Dependencies ---")
        deps = dep_parser.parse_dependencies(repo_path)
        print(f"  Nodes: {len(deps['nodes'])}")
        print(f"  Edges: {len(deps['edges'])}")
        if deps["edges"][:3]:
            print("  Sample edges:")
            for edge in deps["edges"][:3]:
                print(f"    {edge['source']} -> {edge['target']}")

        # 8. Quality score
        print("\n--- Quality Score ---")
        quality = quality_scorer.score(repo_path, tech)
        print(f"  Overall: {quality['overall']}/100")
        print("  Breakdown:")
        for dim, score in quality["breakdown"].items():
            bar = "█" * (score // 5) + "░" * (20 - score // 5)
            print(f"    {dim:20s} {bar} {score}")
        print("  Badges:")
        for badge, has in quality["badges"].items():
            print(f"    {'✓' if has else '✗'} {badge}")

        print(f"\n{'='*60}")
        print("All services passed!")
        print(f"{'='*60}\n")

    finally:
        github.cleanup(repo_path)
        print("Cleaned up temp directory.")


if __name__ == "__main__":
    asyncio.run(main())
