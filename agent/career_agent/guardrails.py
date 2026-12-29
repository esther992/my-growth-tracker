import re
from dataclasses import dataclass


@dataclass(frozen=True)
class PiiFinding:
    category: str
    count: int


PII_PATTERNS = {
    "email": re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.I),
    "phone": re.compile(r"(?<!\w)(?:\+91[-.\s]?|91[-.\s]?|0)?[6-9]\d{9}(?!\w)"),
    "aadhaar": re.compile(r"(?<!\d)\d{4}[-\s]?\d{4}[-\s]?\d{4}(?!\d)"),
    "pan": re.compile(r"(?<![A-Z0-9])[A-Z]{5}\d{4}[A-Z](?![A-Z0-9])", re.I),
    "ssn": re.compile(r"(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)"),
    "credit_card": re.compile(r"(?<!\d)(?:\d[ -]?){13,19}(?!\d)"),
}


def find_pii(text: str) -> list[PiiFinding]:
    findings = []
    for category, pattern in PII_PATTERNS.items():
        count = len(pattern.findall(text))
        if count:
            findings.append(PiiFinding(category=category, count=count))
    return findings


def scan_request_for_pii(request_data: dict) -> list[PiiFinding]:
    import json

    text = json.dumps(request_data, ensure_ascii=False)
    return find_pii(text)


def validate_content_scope(request_data: dict) -> None:
    text = " ".join([
        str(request_data.get("jobDescriptions", "")),
        str(request_data.get("projects", "")),
        str(request_data.get("skills", "")),
    ])
    if len(text.strip()) < 40:
        raise ValueError("Provide enough JD, project, or skill details for a useful analysis.")
