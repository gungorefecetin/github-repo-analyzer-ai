from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()


@router.post("/api/analyze")
async def start_analysis():
    return JSONResponse(
        status_code=501,
        content={"detail": "Not implemented yet — Day 2"},
    )
