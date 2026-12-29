import json
import os

import httpx
from pydantic import ValidationError

from .models import CareerAnalysisRequest, CareerAnalysisResult
from .prompts import SYSTEM_PROMPT, build_user_prompt
from .guardrails import scan_request_for_pii, validate_content_scope


class CareerAnalyzer:
    def __init__(self, model: str | None = None, api_key: str | None = None) -> None:
        self.model = model or os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")

    def analyze(self, request: CareerAnalysisRequest) -> CareerAnalysisResult:
        request_data = request.model_dump()
        pii_findings = scan_request_for_pii(request_data)
        if pii_findings:
            categories = ", ".join(finding.category for finding in pii_findings)
            raise ValueError(f"Personal information detected ({categories}); remove it before analysis.")
        validate_content_scope(request_data)
        if not self.api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        response = httpx.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent",
            headers={"x-goog-api-key": self.api_key},
            json={
                "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
                "contents": [{"parts": [{"text": build_user_prompt(request_data)}]}],
                "generationConfig": {
                    "temperature": 0.2,
                    "responseMimeType": "application/json",
                },
            },
            timeout=120,
        )
        try:
            response.raise_for_status()
        except httpx.HTTPError as error:
            raise RuntimeError("Gemini is unavailable or the request was rejected.") from error
        candidates = response.json().get("candidates", [])
        text = "".join(
            part.get("text", "")
            for candidate in candidates
            for part in candidate.get("content", {}).get("parts", [])
        )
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
