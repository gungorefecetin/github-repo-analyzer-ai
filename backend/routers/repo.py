from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()


@router.get("/api/repo/{analysis_id}")
async def get_analysis(analysis_id: str):
    return JSONResponse(
        status_code=501,
        content={"detail": "Not implemented yet — Day 2"},
    )
