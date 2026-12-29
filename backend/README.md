# Backend

FastAPI API for the career analysis agent.

## Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -e ../agent
pip install -e .
copy .env.example .env
```

Create a new Gemini API key, place it in `.env`, and run:

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. The `/api/career/analyze`
endpoint accepts selected JD, project, and skill data. It never requires browser-side
API keys.
