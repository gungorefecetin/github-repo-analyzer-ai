from fastapi import APIRouter
from fastapi.responses import JSONResponse

router = APIRouter()


@router.post("/api/compare")
async def compare_repos():
    return JSONResponse(
        status_code=501,
        content={"detail": "Not implemented yet — Day 2"},
    )
