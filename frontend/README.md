# SHNOOR Authentication + Dashboard

## Run
```bash
npm install
npm run dev
```

## Flow
- `/` redirects to `/login` if signed out, otherwise `/dashboard`.
- `/signup` creates a demo account and signs the user in.
- `/login` checks the demo account.
- `/dashboard` is protected by `ProtectedRoute`.
- Click the profile menu/logout control in the dashboard to sign out.

## Important
This is a frontend-only demo using `localStorage`. It stores demo passwords in the browser and is NOT secure or production-ready. Do not use real passwords. Before deployment, implement server-side authentication, password hashing, secure HttpOnly cookies, and PostgreSQL-backed users. Protect backend API routes too.
