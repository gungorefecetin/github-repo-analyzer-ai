from fastapi import APIRouter, HTTPException

from config import settings
from models.schemas import CompareRequest, CompareResponse, MetricComparison
from services.ai_analyzer import AIAnalyzer
from utils.cache import analysis_cache

router = APIRouter()

COMPARE_METRICS = [
    "documentation", "testing", "code_structure",
    "dependency_health", "ci_cd", "security",
]


@router.post("/api/compare", response_model=CompareResponse)
async def compare_repos(request: CompareRequest):
    """Compare two analyzed repositories."""
    data_a = analysis_cache.get(request.repo_a)
    data_b = analysis_cache.get(request.repo_b)

    if not data_a:
        raise HTTPException(
            status_code=404, detail=f"Analysis not found: {request.repo_a}"
        )
    if not data_b:
        raise HTTPException(
            status_code=404, detail=f"Analysis not found: {request.repo_b}"
        )

    if data_a.get("status") != "complete":
        raise HTTPException(
            status_code=400, detail=f"Analysis {request.repo_a} is not complete"
        )
    if data_b.get("status") != "complete":
        raise HTTPException(
            status_code=400, detail=f"Analysis {request.repo_b} is not complete"
        )

    # Build per-metric comparison
    breakdown_a = data_a.get("quality_score", {}).get("breakdown", {})
    breakdown_b = data_b.get("quality_score", {}).get("breakdown", {})

    comparison = {}
    for metric in COMPARE_METRICS:
        score_a = breakdown_a.get(metric, 0)
        score_b = breakdown_b.get(metric, 0)
        if score_a > score_b:
            winner = "a"
        elif score_b > score_a:
            winner = "b"
        else:
            winner = "tie"
        comparison[metric] = MetricComparison(a=score_a, b=score_b, winner=winner)

    # AI comparison summary
    ai = AIAnalyzer(api_key=settings.openai_api_key, model=settings.ai_model)
    summary_a = {
        "name": data_a.get("repo_name"),
        "owner": data_a.get("owner"),
        "tech_stack": data_a.get("tech_stack"),
        "quality_score": data_a.get("quality_score"),
        "stats": data_a.get("stats"),
    }
    summary_b = {
        "name": data_b.get("repo_name"),
        "owner": data_b.get("owner"),
        "tech_stack": data_b.get("tech_stack"),
        "quality_score": data_b.get("quality_score"),
        "stats": data_b.get("stats"),
    }
    ai_summary = await ai.compare_repos(summary_a, summary_b)

    return CompareResponse(
        repo_a={
            "name": data_a.get("repo_name"),
            "owner": data_a.get("owner"),
            "quality_score": data_a.get("quality_score"),
        },
        repo_b={
            "name": data_b.get("repo_name"),
            "owner": data_b.get("owner"),
            "quality_score": data_b.get("quality_score"),
        },
        comparison=comparison,
        ai_summary=ai_summary,
    )
