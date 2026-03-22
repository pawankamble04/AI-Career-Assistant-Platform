# AI Career Assistant Platform

A focused full-stack MVP that helps a user move from resume analysis to job matching and interview preparation.

## What is inside

- `frontend/` React + Vite client
- `backend/` Express API with auth, resume analysis, job matching, interview prep, and history
- `docs/` architecture notes

## Current MVP shape

- User registration and login
- PDF resume upload and text extraction
- One-click PDF upload and analysis
- Resume analysis from pasted resume text
- Target-role based skill-gap analysis
- Persistent job catalog with recruiter-managed job posting
- Application tracker with statuses, notes, and follow-up dates
- Interview question generation from missing skills
- Analysis history dashboard
- Export role-specific analysis reports as PDF
- Saved AI prompt history with edit and delete controls
- Direct AI execution for generated and saved prompts
- Dashboard analytics for roles, applications, and prompt activity
- Recruiter workspace for seeding and managing jobs

## Why this version first

The project is intentionally built to work before real API keys are added. The backend uses an offline heuristic engine now, and the codebase is ready for real AI and database integration in the next step.

If `OPENAI_API_KEY` is configured, resume coaching and interview generation switch to OpenAI automatically. If the key is missing or a provider call fails, the app falls back to the local engine instead of breaking the flow.

If `MONGODB_URI` is configured and reachable, users and analyses are stored in MongoDB. If it is missing or the connection fails, the app falls back to in-memory mode so local development still works.

## Run later after installing dependencies

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment values we will wire next

- Backend:
  - `PORT`
  - `APP_ORIGIN`
  - `TOKEN_SECRET`
  - `MONGODB_URI`
  - `MONGODB_DB_NAME`
  - `OPENAI_API_KEY`
  - `OPENAI_MODEL`
  - `OPENAI_REASONING_EFFORT`
- Frontend:
  - `VITE_API_BASE_URL`

## Next upgrade path

1. Tighten MongoDB schemas and add migrations or seeding as needed
2. Improve PDF cleanup heuristics for messy resumes
3. Add recruiter pipelines, collaboration, and candidate review views
4. Add external job ingestion, richer analytics, and deeper AI workflows
