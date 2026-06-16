# BurnoutIQ

Enterprise AI Workforce Intelligence Platform that predicts employee burnout risk using HRMS-exported data. Premium luxury design inspired by Apple, Rolex, and Jacob & Co.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Three.js (3D), GSAP + ScrollTrigger (animations)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/burnoutiq/` — React+Vite frontend (landing page + login)
  - `src/pages/Landing.tsx` — Single-screen cinematic 3D landing page
  - `src/pages/Login.tsx` — Premium login page with 3D globe background
- `artifacts/api-server/` — Express backend

## Architecture decisions

- Landing page is single-screen (no scroll) — pure cinematic 3D with minimal text overlay
- Three.js scenes include graceful WebGL fallback (try/catch) so page renders even without GPU
- "Get Started" and "Sign In" both route to `/login`
- Login page simulates auth with 1.8s delay (backend integration pending)
- Color system: Deep Graphite #020204 bg, Champagne Gold #D4AF37, Platinum Ivory #FDFBF7

## Product

- Landing page: fullscreen 3D crystalline icosahedron core + particle network + orbit rings + mouse parallax
- Login page: rotating wireframe globe background + glass morphism card + show/hide password + remember me
- Dashboard: planned (post-login destination)

## User preferences

- No emojis in the UI
- Single-screen landing page — no scrolling sections
- Premium luxury aesthetic: Apple/Rolex level quality
- "Get Started" → `/login`, "Sign In" → `/login`

## Gotchas

- WebGL context cannot be created in headless/screenshot environments — this is expected; in real browsers Three.js renders fully
- Do NOT use `pnpm dev` at workspace root — use workflow runner or `pnpm --filter @workspace/burnoutiq run dev`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
