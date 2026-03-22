# Architecture Notes

## Product loop

1. User signs up or logs in
2. User pastes resume text and selects a target role
3. User can also upload a PDF, which is parsed in memory into editable text or analyzed directly in one request
4. Backend extracts skills and computes an explainable score
5. Backend ranks curated jobs from detected skills
6. User tracks saved and applied roles in the application pipeline
7. Backend generates interview questions and prompt outputs from the latest context
8. Results are stored in history and analytics views for dashboard review

## Frontend

- React + Vite
- Protected routes for authenticated pages
- Local session persistence with `localStorage`
- Pages organized around one journey instead of unrelated AI tools
- Candidate and recruiter views for different parts of the workflow

## Backend

- Express API with modular controllers and services
- Custom signed token flow for local development
- MongoDB persistence when configured, with in-memory fallback for local-first development
- Rule-based resume scoring so the result is explainable in interviews
- OpenAI integration for coaching and interview generation when env keys are present
- Automatic offline fallback so the app still works during local setup or provider errors
- Role-specific PDF report templates for exportable resume coaching summaries
- Editable saved prompt history so prompt workflows can be refined over time
- Prompt execution endpoints for running generated or saved prompts directly from the dashboard
- Persistent application tracking and recruiter-managed jobs instead of read-only mock flows

## Core endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/resumes/parse`
- `POST /api/resumes/analyze-pdf`
- `POST /api/resumes/analyze`
- `GET /api/jobs/recommendations`
- `POST /api/jobs`
- `POST /api/jobs/seed`
- `PUT /api/jobs/:jobId`
- `DELETE /api/jobs/:jobId`
- `GET /api/applications`
- `POST /api/applications`
- `PUT /api/applications/:applicationId`
- `DELETE /api/applications/:applicationId`
- `POST /api/interview/questions`
- `GET /api/history`
- `GET /api/history/summary`
- `GET /api/history/:analysisId/export`
- `GET /api/prompts`
- `POST /api/prompts`
- `POST /api/prompts/run`
- `PUT /api/prompts/:promptId`
- `DELETE /api/prompts/:promptId`
- `POST /api/prompts/:promptId/run`

## Storage behavior

- `User` and `Analysis` records are persisted to MongoDB when the backend starts with a valid `MONGODB_URI`
- `Job`, `Application`, and `PromptRun` records also persist to MongoDB when configured
- If MongoDB is not configured or the connection fails, the backend reports `database.mode: "memory"` from `/api/health`
- Seeded job data can bootstrap the catalog, but jobs now live in the datastore
- Uploaded PDFs are processed in memory and are not stored on disk by the current backend

## Next technical upgrades

- Improve PDF cleanup heuristics for messy resume layouts
- Add deeper recruiter collaboration and candidate review workflows
- Introduce external job ingestion and notification automation
- Add interview outcome tracking and longitudinal career analytics
