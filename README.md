# Student Result Analysis — Frontend

Plain Vite + React SPA (no server-side rendering) for the Student Result
Analysis dashboard. Ported from a Lovable-generated TanStack Start project —
all the page logic, charts, and the dark/teal theme are unchanged, but the
build is now a static site (`dist/index.html`) with no Node server, no
Nitro, and no Lovable-specific tooling. This avoids the SSR deployment
issues TanStack Start caused on Vercel previously.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

By default the app calls `http://127.0.0.1:8000` — make sure your FastAPI
backend is running there, or set `VITE_API_BASE_URL` in `.env` to point
elsewhere.

## Deploying to Vercel

1. Push this folder to a GitHub repo (or the repo your `backend` already
   lives in, as a sibling folder).
2. In Vercel, import the repo and set the **root directory** to this
   `frontend` folder if it's part of a larger repo.
3. Framework preset: **Vite**. Build command: `npm run build`. Output
   directory: `dist` (Vercel usually detects this automatically).
4. Add an environment variable: `VITE_API_BASE_URL` set to your deployed
   backend's URL (e.g. your Render URL), not `127.0.0.1`.
5. Deploy. `vercel.json` in this folder handles the SPA rewrite so
   refreshing `/students` or `/subjects` doesn't 404.

## Notes on field names

`src/lib/api.ts` reads every field through a case/underscore-insensitive
`pick()` helper, so small differences between your FastAPI response casing
(e.g. `Class_Average` vs `class_average`) resolve automatically. If a card
ever shows `—`, it means none of the expected name variants matched — check
the real response shape at `/docs` on your backend and add the exact key
to the relevant `pick(...)` call.
