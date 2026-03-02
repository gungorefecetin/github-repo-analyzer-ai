from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # API keys
    openai_api_key: str = ""
    github_token: Optional[str] = None

    # Server
    host: str = "0.0.0.0"
    port: int = 8000

    # Analysis limits
    max_repo_size_mb: int = 500
    clone_timeout_seconds: int = 120
    max_files_for_deps: int = 500

    # AI
    ai_model: str = "gpt-4o"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
