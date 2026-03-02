import asyncio
import uuid

from fastapi import APIRouter, HTTPException

from config import settings
from models.schemas import AnalyzeRequest, AnalyzeResponse
from routers import analyses
from services.ai_analyzer import AIAnalyzer
from services.dependency_parser import DependencyParser
from services.file_analyzer import FileAnalyzer
from services.github_service import GitHubService
from services.orchestrator import AnalysisOrchestrator
from services.quality_scorer import QualityScorer
from services.tech_detector import TechDetector

router = APIRouter()


@router.post("/api/analyze", response_model=AnalyzeResponse)
async def start_analysis(request: AnalyzeRequest):
    """Start a new repository analysis."""
    # Validate URL
    try:
        GitHubService.parse_github_url(request.repo_url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Generate analysis ID
    analysis_id = uuid.uuid4().hex[:8]

    # Create event queue for SSE streaming
    event_queue: asyncio.Queue = asyncio.Queue()
    analyses[analysis_id] = {"event_queue": event_queue}

    # Build service instances
    github = GitHubService(github_token=settings.github_token)
    file_analyzer = FileAnalyzer()
    dep_parser = DependencyParser()
    ai_analyzer = AIAnalyzer(
        api_key=settings.openai_api_key, model=settings.ai_model
    )
    quality_scorer = QualityScorer()
    tech_detector = TechDetector()

    orchestrator = AnalysisOrchestrator(
        github=github,
        files=file_analyzer,
        deps=dep_parser,
        ai=ai_analyzer,
        quality=quality_scorer,
        tech=tech_detector,
    )

    # Start analysis in background
    asyncio.create_task(
        orchestrator.run(request.repo_url, event_queue, analysis_id, request.branch)
    )

    return AnalyzeResponse(
        analysis_id=analysis_id,
        status="processing",
        stream_url=f"/api/stream/{analysis_id}",
    )
