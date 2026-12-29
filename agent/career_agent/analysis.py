import json
import os
import time

import httpx
from pydantic import ValidationError

from .models import CareerAnalysisRequest, CareerAnalysisResult
from .prompts import SYSTEM_PROMPT, build_user_prompt
from .guardrails import scan_request_for_pii, validate_content_scope
from .logging import write_agent_log


class CareerAnalyzer:
    def __init__(self, model: str | None = None, api_key: str | None = None) -> None:
        self.model = model or os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")

    def analyze(self, request: CareerAnalysisRequest) -> CareerAnalysisResult:
        started = time.perf_counter()
        request_data = request.model_dump()
        pii_findings = scan_request_for_pii(request_data)
        if pii_findings:
            categories = ", ".join(finding.category for finding in pii_findings)
            error = f"Personal information detected ({categories}); remove it before analysis."
            write_agent_log("career-analyzer", self.model, request_data, None, elapsed_ms(started), error)
            raise ValueError(error)
        validate_content_scope(request_data)
        if not self.api_key:
            error = "GEMINI_API_KEY is not configured"
            write_agent_log("career-analyzer", self.model, request_data, None, elapsed_ms(started), error)
            raise RuntimeError(error)
        last_error: Exception | None = None
        response: httpx.Response | None = None
        for attempt in range(2):
            try:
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
                    timeout=httpx.Timeout(300, connect=30),
                )
                response.raise_for_status()
                break
            except httpx.TimeoutException as error:
                last_error = error
                if attempt == 1:
                    message = "Gemini analysis timed out after retry."
                    write_agent_log("career-analyzer", self.model, request_data, None, elapsed_ms(started), message)
                    raise RuntimeError(message) from error
            except httpx.HTTPError as error:
                last_error = error
                status = response.status_code if response is not None else None
                provider_detail = ""
                if response is not None:
                    try:
                        provider_detail = response.json().get("error", {}).get("message", "")
                    except (ValueError, AttributeError):
                        provider_detail = response.text[:500]
                message = f"Gemini request failed (status {status})."
                write_agent_log("career-analyzer", self.model, request_data, provider_detail, elapsed_ms(started), message)
                raise RuntimeError(message) from error
        if response is None:
            message = "Gemini analysis failed without a response."
            write_agent_log("career-analyzer", self.model, request_data, None, elapsed_ms(started), message)
            raise RuntimeError(message) from last_error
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
            write_agent_log("career-analyzer", self.model, request_data, result.model_dump(), elapsed_ms(started))
            return result
        except (json.JSONDecodeError, ValidationError) as error:
            message = "Career analysis returned invalid structured output"
            write_agent_log("career-analyzer", self.model, request_data, text, elapsed_ms(started), message)
            raise RuntimeError(message) from error
        except RuntimeError as error:
            write_agent_log("career-analyzer", self.model, request_data, text, elapsed_ms(started), str(error))
            raise


def elapsed_ms(started: float) -> int:
    return round((time.perf_counter() - started) * 1000)


def validate_result(result: CareerAnalysisResult) -> None:
    if not result.keyRequirements:
        raise RuntimeError("Career analysis did not identify any requirements")
    if not result.skillGaps:
        raise RuntimeError("Career analysis did not identify any skill gaps")
    if len(result.sevenDayPlan) != 7:
        raise RuntimeError("Career analysis did not produce exactly seven plan actions")
    for draft in (result.linkedinDraft, result.naukriDraft):
        if not draft.strip():
            raise RuntimeError("Career analysis profile draft is missing")
