from fastapi import APIRouter, HTTPException

from utils.cache import analysis_cache

router = APIRouter()


@router.get("/api/repo/{analysis_id}")
async def get_analysis(analysis_id: str):
    """Get cached analysis results."""
    data = analysis_cache.get(analysis_id)
    if not data:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return data
