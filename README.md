# dtrw-app-apteczka

Monorepo for a medicine cabinet app with:
- **backend**: Fastify + Drizzle + SQLite
- **frontend**: React + Vite + RTK Query + Ant Design
- **tests**: Vitest (unit/integration) + Playwright (E2E)

## Requirements

- Node **^26.14.0** (see `engines.node`)
- pnpm **12.28.0** (see `packageManager`)

## Workspace layout

```text
packages/
  backend/   Fastify API, Drizzle schema/migrations, backend tests
  frontend/  React app, RTK Query APIs, frontend tests
scripts/     Workspace helper scripts (validation + parallel runner)
tests/       Playwright E2E tests
```

## Quick start

Install dependencies:

```bash
pnpm install
```

Run backend + frontend in parallel:

```bash
pnpm dev
```

Frontend runs on `http://localhost:3000` and proxies `/api` to backend on `http://localhost:4000`.

## Common scripts (repo root)

- `pnpm dev` – run package dev scripts in parallel
- `pnpm build` – build all packages
- `pnpm lint` – lint all packages
- `pnpm typecheck` – typecheck all packages
- `pnpm test` – run Vitest workspace tests
- `pnpm test:playwright` – run E2E tests
- `pnpm test:all` – run Vitest + Playwright commands
- `pnpm check-all` – validate workspace, then lint/typecheck/test across packages
- `pnpm clear` – remove generated build/test artifacts

## Backend notes

- Entry point: `packages/backend/src/server.ts`
- App composition: `packages/backend/src/app.ts`
- Database provider: `packages/backend/src/database/database.provider.ts`
- Drizzle config: `packages/backend/drizzle.config.ts`

Useful backend scripts:
- `pnpm --filter backend dev:tsx`
- `pnpm --filter backend migrate:dev`
- `pnpm --filter backend migrate:test`
- `pnpm --filter backend generate`

## Frontend notes

- App entry: `packages/frontend/src/main.tsx`
- Main view: `packages/frontend/src/views/main.tsx`
- Store: `packages/frontend/src/store/store.ts`

Useful frontend scripts:
- `pnpm --filter frontend dev`
- `pnpm --filter frontend build`
- `pnpm --filter frontend test`

## Testing

- Workspace Vitest config: `vitest.config.ts` (projects in `packages/*`)
- Backend tests run in Node with `maxWorkers: 1` (SQLite-safe)
- Frontend tests run in jsdom
- Playwright config: `playwright.config.ts`

## Agent-focused docs

See `AGENTS.md` for a concise, implementation-oriented architecture and workflow guide for coding agents.
