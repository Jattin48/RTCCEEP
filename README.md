# SHNOOR

SHNOOR is a React + Vite frontend with a Node.js + Express backend using ES modules.

## Project structure

- `frontend/` — existing React dashboard and demo authentication UI
- `backend/` — Express API foundation (ES6 `import` / `export`)
- `backend/src/routes/` — API routes
- `backend/src/controllers/` — request handlers
- `backend/src/middleware/` — 404 and centralized error handling

## First-time setup

Run these commands from the **SHNOOR root folder**:

```bash
npm install
npm run install:apps
```

Copy `backend/.env.example` to `backend/.env`. The defaults work for local development.

## Start frontend and backend together

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health
- Frontend API proxy: `/api` → `http://localhost:5000`

## Current scope

The backend currently provides only the Express foundation and health-check endpoint. Authentication and database integration are intentionally not implemented yet; those are planned for the next development phase.

The existing frontend demo login/signup remains localStorage-based for now. Do not use real passwords in this demo.

Dashboard project cards, statistics, shortcuts, notifications and activity no longer use seeded demo projects or fake team activity. Projects created in the dashboard are saved in browser localStorage per signed-in demo account. This is temporary frontend persistence until backend project APIs are added.
