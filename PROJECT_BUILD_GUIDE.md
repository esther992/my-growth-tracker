# My Growth Tracker — Complete Build Guide

This document explains how the project is organised and how each authored project file
contributes to the application.

## 1. Project overview

The repository is split into three areas:

```text
my-growth-tracker/
├── frontend/   React + TypeScript application
├── backend/    FastAPI Python API
└── agent/      Python career-analysis agent package
```

The frontend stores most user data in browser `localStorage`. The backend exposes
`POST /api/career/analyze`, and the agent calls Gemini from the backend. API keys stay
on the backend and are never added to React code.

## 2. Prerequisites

- Windows 10/11
- Node.js and npm
- Python 3.10 or newer
- Gemini API key
- Git

## 3. Frontend setup

Run these commands in a PowerShell terminal:

```powershell
cd D:\my-growth-tracker\frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:8000
```

Restart Vite after changing this file.

## 4. Backend setup

Run these commands in another PowerShell terminal:

```powershell
cd D:\my-growth-tracker\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ../agent
pip install -e .
copy .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Edit `backend/.env`:

```env
GEMINI_API_KEY=your-new-key
GEMINI_MODEL=gemini-3.5-flash-lite
CORS_ORIGINS=http://localhost:5173
```

Backend URLs:

- Health: `http://127.0.0.1:8000/api/health`
- API documentation: `http://127.0.0.1:8000/docs`
- Career analysis: `http://127.0.0.1:8000/api/career/analyze`

The real `backend/.env` and `frontend/.env` are local files and must not be committed.

## 5. Runtime request flow

1. The user enters or selects JDs/projects in the React frontend.
2. The frontend sends consent-based selected data to `/api/career/analyze`.
3. FastAPI validates the Pydantic request.
4. The agent checks for PII and minimum content requirements.
5. The agent sends a structured prompt to Gemini.
6. Gemini returns JSON.
7. Pydantic validates the response shape.
8. The backend returns the result to React.
9. The frontend displays requirements, gaps, project matches, a seven-day plan,
   and LinkedIn/Naukri drafts.
10. A redacted JSONL log is written for the attempt.

## 6. Frontend file guide

### Root frontend files

- `frontend/package.json` — npm scripts and frontend dependencies.
- `frontend/package-lock.json` — exact npm dependency versions.
- `frontend/index.html` — browser HTML shell and React entry script.
- `frontend/vite.config.ts` — Vite configuration and React plugin.
- `frontend/tsconfig.json` — TypeScript project references.
- `frontend/tsconfig.app.json` — browser application compiler options.
- `frontend/tsconfig.node.json` — Vite/config compiler options.
- `frontend/.env.example` — safe frontend environment template.
- `frontend/.env` — local frontend environment values; ignored by Git.
- `frontend/vite-env.d.ts` — Vite environment/type declarations.
- `frontend/README.md` — frontend-specific run notes.

### Frontend entry and composition

- `frontend/src/main.tsx` — creates the React root, enables `StrictMode`, and loads
  `global.css`.
- `frontend/src/app/App.tsx` — application state, page routing, task hooks, and
  page-to-component composition.
- `frontend/src/styles/global.css` — global layout, responsive styles, component
  styles, forms, panels, tables/cards, and feature styling.
- `frontend/src/types/index.ts` — shared TypeScript types for tasks, certifications,
  applications, projects, JDs, interview questions, skills, and career analysis.

### Layout components

- `frontend/src/components/layout/Sidebar.tsx` — navigation items and active page.
- `frontend/src/components/layout/AppLayout.tsx` — sidebar, top bar, content area,
  date, and page container.
- `frontend/src/components/common/PageHeader.tsx` — shared page title, subtitle,
  eyebrow, and avatar header.

### Task components

- `frontend/src/components/tasks/TaskForm.tsx` — creates a task with title/category/date.
- `frontend/src/components/tasks/TaskList.tsx` — displays, completes, and deletes tasks.
- `frontend/src/components/tasks/QuickTaskButton.tsx` — inline add-task control used
  across career, certification, AI learning, and JD features.

### Hooks

- `frontend/src/hooks/useLocalStorage.ts` — typed browser local storage state.
- `frontend/src/hooks/useTasks.ts` — task loading, creation, completion, deletion,
  and derived task lists.
- `frontend/src/hooks/useCertifications.ts` — certification and topic state.

### Services

- `frontend/src/services/storageService.ts` — local storage get/set/remove wrapper.
- `frontend/src/services/taskService.ts` — task persistence operations.
- `frontend/src/services/certificationService.ts` — certification defaults,
  persistence, and topic updates.

### Pages/features

- `frontend/src/features/overview/OverviewPage.tsx` — dashboard, daily learning habit,
  priorities, focus areas, and overview statistics.
- `frontend/src/features/tasks/TasksPage.tsx` — complete task history, search, and
  pending/completed filters.
- `frontend/src/features/certifications/CertificationsPage.tsx` — certification
  roadmap, topic progress, exam dates, official learning resources, and quick tasks.
- `frontend/src/features/ai-learning/AiLearningPage.tsx` — AI learning paths and
  quick task creation.
- `frontend/src/features/career/CareerPage.tsx` — career plan, JD-linked skills,
  portfolio projects, interview questions, application tracker, reminders, and
  Gemini career analysis.
- `frontend/src/features/interview/InterviewPrepPage.tsx` — saves/pastes JDs,
  performs local keyword analysis, and manages saved JD records.
- `frontend/src/features/schedule/SchedulePage.tsx` — weekly schedule template.
- `frontend/src/features/review/WeeklyReviewPage.tsx` — completed/pending task review
  and saved weekly reflection.
- `frontend/src/features/later/LaterIdeasPage.tsx` — parked ideas.

## 7. Backend file guide

- `backend/pyproject.toml` — backend package metadata and FastAPI/Uvicorn dependencies.
- `backend/app/__init__.py` — marks `app` as a Python package.
- `backend/app/main.py` — FastAPI app, CORS, health route, and
  `/api/career/analyze` endpoint.
- `backend/.env.example` — safe backend environment template.
- `backend/.env` — real local Gemini key and model settings; ignored by Git.
- `backend/README.md` — backend setup instructions.
- `backend/.gitkeep` — preserves the folder in Git before files existed.
- `backend/.venv/` — local Python virtual environment; ignored by Git.

## 8. Agent file guide

- `agent/pyproject.toml` — agent package metadata and HTTP/Pydantic dependencies.
- `agent/career_agent/__init__.py` — exports `CareerAnalyzer`.
- `agent/career_agent/models.py` — Pydantic input/output models and structured response
  schema.
- `agent/career_agent/prompts.py` — system prompt and user-prompt builder.
- `agent/career_agent/guardrails.py` — PII detection and basic content-scope validation.
- `agent/career_agent/logging.py` — redacted, dated, per-analysis JSONL logging.
- `agent/career_agent/analysis.py` — Gemini HTTP call, retries, structured output
  validation, timing, and log recording.
- `agent/README.md` — agent setup and usage.
- `agent/logs/` — runtime JSONL logs; ignored by Git.
- `agent/.gitkeep` — preserves the folder in Git.

## 9. Root file guide

- `.gitignore` — excludes virtual environments, dependencies, build output, environment
  files, caches, logs, and local generated files.
- `PROJECT_BUILD_GUIDE.md` — this complete project guide.

Some generated directories such as `node_modules/`, `dist/`, `.venv/`, `__pycache__/`,
editable package metadata, and logs are created during setup or runtime. They are not
application source and should not normally be committed.

## 10. Build and validate

Frontend:

```powershell
cd D:\my-growth-tracker\frontend
npm run build
```

Backend syntax:

```powershell
cd D:\my-growth-tracker\backend
.\.venv\Scripts\Activate.ps1
python -m compileall -q app ..\agent\career_agent
```

Health check:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

Expected result:

```text
status
------
ok
```

## 11. Security rules

- Never commit real API keys.
- Keep real keys in ignored `.env` files.
- Use `.env.example` only with placeholders.
- Revoke exposed keys immediately.
- Avoid sending names, phone numbers, emails, Aadhaar/PAN numbers, or other PII.
- Review generated profile drafts before using them.
- Do not let the agent automatically update LinkedIn or Naukri.
- Keep local logs private and delete them when no longer needed.

## 12. Daily development commands

Terminal 1:

```powershell
cd D:\my-growth-tracker\backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Terminal 2:

```powershell
cd D:\my-growth-tracker\frontend
npm run dev
```

Keep both terminals open while using the app.
