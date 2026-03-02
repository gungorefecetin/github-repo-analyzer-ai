import asyncio
import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from routers import analyses

router = APIRouter()


@router.get("/api/stream/{analysis_id}")
async def stream_analysis(analysis_id: str):
    """SSE endpoint that streams analysis events."""

    async def event_generator():
        if analysis_id not in analyses:
            yield f"data: {json.dumps({'type': 'error', 'message': 'Analysis not found'})}\n\n"
            return

        event_queue: asyncio.Queue = analyses[analysis_id]["event_queue"]

        while True:
            try:
                event = await asyncio.wait_for(event_queue.get(), timeout=300)
                yield f"data: {json.dumps(event)}\n\n"

                if event["type"] in ("complete", "error"):
                    break
            except asyncio.TimeoutError:
                yield f"data: {json.dumps({'type': 'heartbeat'})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
