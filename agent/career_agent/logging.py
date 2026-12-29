import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from .guardrails import PII_PATTERNS

_lock = Lock()


def _redact(value: Any) -> Any:
    if isinstance(value, dict):
        return {key: _redact(item) for key, item in value.items()}
    if isinstance(value, list):
        return [_redact(item) for item in value]
    if not isinstance(value, str):
        return value
    redacted = value
    for category, pattern in PII_PATTERNS.items():
        redacted = pattern.sub(f"[REDACTED {category.upper()}]", redacted)
    return redacted


def write_agent_log(agent: str, model: str, request: dict, output: Any, elapsed_ms: int, error: str | None = None) -> None:
    log_dir = Path(os.getenv("AGENT_LOG_DIR", Path(__file__).resolve().parents[1] / "logs"))
    log_dir.mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc)
    log_file = log_dir / f"{now.strftime('%Y-%m-%d_%H-%M-%S-%f')}_career-agent_{uuid.uuid4().hex[:8]}.jsonl"
    entry = {
        "timestampUtc": now.isoformat(),
        "agent": agent,
        "model": model,
        "elapsedMs": elapsed_ms,
        "input": _redact(request),
        "output": _redact(output),
        "error": error,
    }
    line = json.dumps(entry, ensure_ascii=False)
    with _lock:
        with log_file.open("a", encoding="utf-8") as handle:
            handle.write(line + "\n")
