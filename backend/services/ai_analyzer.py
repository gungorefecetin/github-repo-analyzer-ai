import asyncio
import logging
from typing import AsyncGenerator

import openai

from prompts.analysis_prompts import (
    ARCHITECTURE_PROMPT,
    COMPARISON_PROMPT,
    ONBOARDING_PROMPT,
    QUALITY_PROMPT,
    SECURITY_PROMPT,
    SUGGESTIONS_PROMPT,
)

logger = logging.getLogger(__name__)

# Realistic mock responses per section (used when no API key is set)
MOCK_RESPONSES = {
    "architecture": """## Architecture Pattern

This project follows a **layered architecture** with clear separation between routing, business logic, and data access layers.

## Core Components

- **Entry Point** — The main application file bootstraps the server, registers middleware, and mounts route handlers
- **Routing Layer** — Route definitions handle HTTP concerns (validation, response formatting) and delegate to services
- **Service Layer** — Core business logic lives here, isolated from transport concerns
- **Utilities** — Shared helpers for file I/O, configuration, and cross-cutting concerns

## Data Flow

1. HTTP request hits a route handler
2. Request is validated and parsed
3. Handler calls the appropriate service(s)
4. Service processes data and returns results
5. Handler formats the response and sends it back

## Key Design Decisions

- **Shallow module hierarchy** — Keeps the codebase navigable without deep nesting
- **Configuration via environment** — All secrets and tunables are externalized to env vars
- **Stateless request handling** — Each request is self-contained, enabling horizontal scaling""",
    "quality": """## Strengths

- **Clear project structure** — Files are organized by responsibility, making navigation intuitive
- **Dependency management** — Lock files are present, ensuring reproducible builds
- **Documentation** — README provides setup instructions and project context

## Concerns

- **Test coverage** — Test-to-source ratio could be improved for critical paths
- **Error handling** — Some error paths may not provide enough context for debugging

## Code Organization

The codebase follows conventional patterns for its stack. Source code is cleanly separated from configuration and build artifacts. Import paths are straightforward and avoid circular dependencies.""",
    "onboarding": """## Start Here

1. **README.md** — Understand the project purpose, setup steps, and available scripts
2. **package.json / requirements.txt** — See all dependencies and available commands
3. **Main entry file** — Trace how the application bootstraps and initializes
4. **Route definitions** — Understand the API surface and available endpoints
5. **Core service file** — See the main business logic implementation

## Key Concepts

- **Request lifecycle** — Follow a request from entry to response to understand the full flow
- **Configuration pattern** — Environment variables drive runtime behavior

## Development Workflow

1. Clone the repository and install dependencies
2. Copy the example env file and fill in required values
3. Run the development server with hot reload
4. Make changes and verify with the existing test suite""",
    "security": """## Observations

- **.gitignore is present** — Sensitive files are excluded from version control
- **Environment variables** — Secrets are externalized rather than hardcoded
- **Dependencies are locked** — Reduces risk of supply-chain attacks

## Potential Concerns

- **No rate limiting visible** — API endpoints may be vulnerable to abuse
- **CORS configuration** — Verify that allowed origins are restricted in production

## Recommendations

- Add rate limiting middleware to public-facing endpoints
- Review CORS settings before production deployment
- Consider adding security headers (HSTS, CSP, X-Frame-Options)""",
    "suggestions": """## Quick Wins

- **Add input validation** — Validate all user-supplied data at the API boundary
- **Structured logging** — Replace print statements with a logging framework for better observability
- **Health check endpoint** — Add a /health endpoint for monitoring and load balancer integration

## Medium-term

- **Integration tests** — Add end-to-end tests covering the critical user flows
- **CI pipeline** — Set up automated testing and linting on every push

## Architecture Evolution

Consider introducing a **task queue** (e.g., Celery, Bull) for long-running operations. This would decouple request handling from processing, improve response times, and enable horizontal scaling of workers independently from the API layer.""",
}


class AIAnalyzer:
    def __init__(self, api_key: str, model: str = "gpt-4o"):
        self.api_key = api_key
        self.model = model
        self.mock_mode = not api_key
        if not self.mock_mode:
            self.client = openai.AsyncOpenAI(api_key=api_key)
        else:
            self.client = None
            logger.info("AIAnalyzer running in mock mode (no API key set)")

    async def analyze_section(
        self,
        section: str,
        repo_context: str,
        file_tree_summary: str,
        tech_stack: dict,
        stats: dict,
    ) -> AsyncGenerator[str, None]:
        """Stream AI analysis for a specific section. Yields text chunks."""
        if self.mock_mode:
            async for chunk in self._mock_stream(section):
                yield chunk
            return

        prompts = {
            "architecture": ARCHITECTURE_PROMPT,
            "quality": QUALITY_PROMPT,
            "onboarding": ONBOARDING_PROMPT,
            "security": SECURITY_PROMPT,
            "suggestions": SUGGESTIONS_PROMPT,
        }

        system_prompt = prompts.get(section)
        if not system_prompt:
            yield f"Unknown analysis section: {section}"
            return

        user_message = (
            f"Repository Context:\n"
            f"- Tech Stack: {tech_stack}\n"
            f"- Stats: {stats}\n\n"
            f"File Tree (top 3 levels):\n{file_tree_summary}\n\n"
            f"Key Files Content:\n{repo_context}"
        )

        stream = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            stream=True,
            max_tokens=2000,
            temperature=0.3,
        )

        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    async def compare_repos(
        self, repo_a_summary: dict, repo_b_summary: dict
    ) -> str:
        """Generate comparison summary between two repos."""
        if self.mock_mode:
            return (
                "## Overall Assessment\n\n"
                "Both repositories demonstrate solid engineering practices. "
                "Repo A excels in documentation and CI/CD setup, while Repo B "
                "has stronger test coverage and dependency management.\n\n"
                "## Repo A Advantages\n\n"
                "- More comprehensive README and developer documentation\n"
                "- Established CI/CD pipeline with automated checks\n\n"
                "## Repo B Advantages\n\n"
                "- Higher test-to-source code ratio\n"
                "- Cleaner dependency tree with fewer transitive dependencies\n\n"
                "## Recommendation\n\n"
                "Both repos are well-structured. The choice depends on project "
                "priorities: Repo A for better developer onboarding, Repo B for "
                "more reliable runtime behavior."
            )

        user_content = f"Repo A: {repo_a_summary}\n\nRepo B: {repo_b_summary}"
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": COMPARISON_PROMPT},
                {"role": "user", "content": user_content},
            ],
            max_tokens=1500,
            temperature=0.3,
        )
        return response.choices[0].message.content

    async def _mock_stream(self, section: str) -> AsyncGenerator[str, None]:
        """Simulate streaming by yielding mock content in small chunks."""
        content = MOCK_RESPONSES.get(section, f"Analysis for {section} section.")
        # Yield in word-sized chunks to simulate streaming
        words = content.split(" ")
        buffer = ""
        for i, word in enumerate(words):
            buffer += word + " "
            # Yield every 3-5 words to simulate realistic chunk sizes
            if len(buffer) > 20:
                yield buffer
                buffer = ""
                await asyncio.sleep(0.03)
        if buffer:
            yield buffer
