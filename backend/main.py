from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import analyze, stream, repo, compare
from utils.cache import analysis_cache

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("RepoLens backend starting up...")
    logger.info(f"Server: {settings.host}:{settings.port}")
    logger.info(f"AI Model: {settings.ai_model}")
    logger.info(f"GitHub token: {'configured' if settings.github_token else 'not set (lower rate limits)'}")
    yield
    logger.info("RepoLens backend shutting down...")


app = FastAPI(
    title="RepoLens API",
    description="AI-Powered GitHub Repository Analyzer",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router)
app.include_router(stream.router)
app.include_router(repo.router)
app.include_router(compare.router)


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "active_analyses": analysis_cache.active_count(),
        "cache_size": analysis_cache.size(),
    }
