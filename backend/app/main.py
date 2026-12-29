import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from career_agent import CareerAnalyzer
from career_agent.models import CareerAnalysisRequest, CareerAnalysisResult

load_dotenv(Path(__file__).parents[1] / ".env")

app = FastAPI(title="My Growth Tracker Career API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")],
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/career/analyze", response_model=CareerAnalysisResult)
def analyze_career(request: CareerAnalysisRequest) -> CareerAnalysisResult:
    try:
        return CareerAnalyzer().analyze(request)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
