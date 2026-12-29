import json
import os

import httpx
from pydantic import ValidationError

from .models import CareerAnalysisRequest, CareerAnalysisResult
from .prompts import SYSTEM_PROMPT, build_user_prompt
from .guardrails import scan_request_for_pii, validate_content_scope


class CareerAnalyzer:
    def __init__(self, model: str | None = None, base_url: str | None = None) -> None:
        self.model = model or os.getenv("OLLAMA_MODEL", "qwen2.5:3b")
        self.base_url = (base_url or os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")).rstrip("/")

    def analyze(self, request: CareerAnalysisRequest) -> CareerAnalysisResult:
        request_data = request.model_dump()
        pii_findings = scan_request_for_pii(request_data)
        if pii_findings:
            categories = ", ".join(finding.category for finding in pii_findings)
            raise ValueError(f"Personal information detected ({categories}); remove it before analysis.")
        validate_content_scope(request_data)
        response = httpx.post(
            f"{self.base_url}/api/chat",
            json={
                "model": self.model,
                "stream": False,
                "format": "json",
                "options": {"temperature": 0.2},
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": build_user_prompt(request_data)},
                ],
            },
            timeout=180,
        )
        try:
            response.raise_for_status()
        except httpx.HTTPError as error:
            raise RuntimeError("Ollama is unavailable. Start Ollama and pull the configured model.") from error
        text = response.json().get("message", {}).get("content", "")
        try:
            payload = json.loads(text)
            result = CareerAnalysisResult.model_validate(payload)
            validate_result(result)
            return result
        except (json.JSONDecodeError, ValidationError) as error:
            raise RuntimeError("Career analysis returned invalid structured output") from error


def validate_result(result: CareerAnalysisResult) -> None:
    if not result.keyRequirements:
        raise RuntimeError("Career analysis did not identify any requirements")
    if not result.skillGaps:
        raise RuntimeError("Career analysis did not identify any skill gaps")
    if len(result.sevenDayPlan) != 7:
        raise RuntimeError("Career analysis did not produce exactly seven plan actions")
    for draft in (result.linkedinDraft, result.naukriDraft):
        if len(draft.split()) < 20:
            raise RuntimeError("Career analysis profile draft is too vague")
