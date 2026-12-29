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

Install Ollama and download the configured model:

```powershell
ollama pull qwen2.5:3b
```

Then run:

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. The `/api/career/analyze`
endpoint accepts selected JD, project, and skill data. It never requires browser-side
API keys.
