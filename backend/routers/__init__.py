from typing import Any, Dict

# Shared state: analysis_id → {"event_queue": asyncio.Queue}
# Used by analyze.py (creates entries) and stream.py (reads from queue).
analyses: Dict[str, Dict[str, Any]] = {}
