"""SSE event builders — ensures consistent event shape across the pipeline."""

from typing import Any, Dict


def status_event(
    phase: str, message: str, progress: int, **extra: Any
) -> Dict[str, Any]:
    event: Dict[str, Any] = {
        "type": "status",
        "phase": phase,
        "message": message,
        "progress": progress,
    }
    event.update(extra)
    return event


def data_event(event_type: str, data: Any) -> Dict[str, Any]:
    return {"type": event_type, "data": data}


def ai_chunk_event(section: str, content: str) -> Dict[str, Any]:
    return {"type": "ai_chunk", "section": section, "content": content}


def ai_section_complete_event(
    section: str, title: str, content: str
) -> Dict[str, Any]:
    return {
        "type": "ai_section_complete",
        "section": section,
        "data": {"title": title, "content": content},
    }


def complete_event(analysis_id: str, duration_ms: int) -> Dict[str, Any]:
    return {
        "type": "complete",
        "analysis_id": analysis_id,
        "duration_ms": duration_ms,
        "progress": 100,
    }


def error_event(message: str) -> Dict[str, Any]:
    return {"type": "error", "message": message}


def heartbeat_event() -> Dict[str, Any]:
    return {"type": "heartbeat"}
