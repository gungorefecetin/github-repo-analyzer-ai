from typing import Any, Dict, Optional


class AnalysisCache:
    """In-memory cache for analysis results."""

    def __init__(self):
        self._store: Dict[str, Dict[str, Any]] = {}

    def get(self, analysis_id: str) -> Optional[Dict[str, Any]]:
        return self._store.get(analysis_id)

    def set(self, analysis_id: str, data: Dict[str, Any]) -> None:
        self._store[analysis_id] = data

    def exists(self, analysis_id: str) -> bool:
        return analysis_id in self._store

    def size(self) -> int:
        return len(self._store)

    def active_count(self) -> int:
        return sum(
            1
            for v in self._store.values()
            if v.get("status") == "processing"
        )


analysis_cache = AnalysisCache()
