# AGENTS.md

This file is a fast orientation guide for coding agents working in this repository.

## 1) Project at a glance

- **Repo type**: pnpm monorepo
- **Runtime**: Node `^26.14.0`
- **Package manager**: pnpm `12.28.0`
- **Workspace packages**: `packages/backend`, `packages/frontend`
- **E2E tests**: root `tests/` with Playwright

## 2) Top-level structure

```text
packages/
  backend/
  frontend/
scripts/
tests/
```

### scripts/

- `scripts/validate-workspace.mjs`  
  Fails if folder name under `packages/` does not match package `"name"` in `package.json`.
- `scripts/run-in-parallel.mjs`  
  Runs matching package scripts concurrently (used by root `dev`).
- `scripts/run-in-parallel.utils.mjs`  
  Output formatting helpers for the parallel runner.

## 3) Root scripts (source of truth: root package.json)

- `pnpm dev` → validate workspace, then run all `dev*` scripts in workspace packages in parallel
- `pnpm build` → build all packages
- `pnpm lint` → lint all packages
- `pnpm typecheck` → typecheck all packages
- `pnpm test` → run Vitest workspace tests
- `pnpm test:coverage` → run Vitest workspace tests iwht coverage collection enabled
- `pnpm test:playwright` → run Playwright tests
- `pnpm test:all` → run both Vitest and Playwright scripts
- `pnpm check-all` → validate + lint/typecheck/test
- `pnpm clear` → remove dist/assembled and test artifacts

## 4) Backend architecture (`packages/backend`)

### Runtime flow

1. `src/server.ts` boots app (`createApp`), registers signal handlers.
2. Calls `app.database.runMigrations()` on startup.
3. Starts Fastify on `0.0.0.0:${PORT}` (default `4000`).

### App composition

- `src/app.ts`:
  - registers raw-body plugin
  - sets Zod validator/serializer compilers
  - sets central error handler
  - registers auth decorator
  - registers services via plugin registry
  - registers controllers with route prefixes

### Modules pattern

Per feature module:
- `*.service.ts` (DB/business logic)
- `*.controller.ts` (HTTP routes + validation)
- `*.schema.ts` where request schema exists
- mirrored `*.test.ts` for service/controller behavior

Current modules:
- `health`
- `medicine`
- `medicine-form`
- `medicine-variant`
- `medicine-stock`

### Database layer

- Provider: `src/database/database.provider.ts`
- ORM: Drizzle (`drizzle-orm`)
- DB client: `@libsql/client` with local SQLite file URL
- Migrations are executed via `drizzle-orm/libsql/migrator` at startup
- Drizzle config: `drizzle.config.ts`
- Schema directory: `src/database/schemas`
- Migrations directory: `drizzle/`

#### Core tables (from schema files)

- `medicines`
- `medicine-forms`
- `medicine-variants`
- `medicine-stock`

### Backend scripts

- `pnpm --filter backend dev:tsx` (watch server with `.env.development`)
- `pnpm --filter backend typecheck`
- `pnpm --filter backend lint`
- `pnpm --filter backend test`
- `pnpm --filter backend generate` (drizzle-kit generate)
- `pnpm --filter backend migrate`
- `pnpm --filter backend migrate:dev`
- `pnpm --filter backend migrate:test`

## 5) Frontend architecture (`packages/frontend`)

### Runtime

- Vite app, default dev port `3000`.
- Proxy config in `vite.config.ts` rewrites `/api/*` to backend `http://localhost:4000/*`.

### State/data

- Redux Toolkit store in `src/store/store.ts`.
- Data fetching through RTK Query APIs:
  - `medicine.api.ts`
  - `medicine-form.api.ts`
  - `medicine-variant.api.ts`
  - `medicine-stock.api.ts`
- Store wires all API reducers + middleware.

### UI

- Entry: `src/main.tsx` / `src/App.tsx`
- Main table: `src/views/main.tsx`
- Add-stock wizard: `src/views/modals/add-stock/*`

### Frontend scripts

- `pnpm --filter frontend dev`
- `pnpm --filter frontend build`
- `pnpm --filter frontend typecheck`
- `pnpm --filter frontend lint`
- `pnpm --filter frontend test`

## 6) Testing map

### Vitest

- Root `vitest.config.ts` runs projects in `packages/*`.
- Backend test config: `packages/backend/vitest.config.ts`
  - Node environment
  - `maxWorkers: 1` (important for SQLite safety)
- Frontend tests are configured in `packages/frontend/vite.config.ts` test block:
  - jsdom
  - setup file `setup-tests.ts`

### Playwright

- Config: `playwright.config.ts`
- Base URL: `http://localhost:3000`
- Web server command: `pnpm dev`
- Health check URL for readiness: `http://localhost:3000/api/health`

## 7) Environment and config

### Backend env parsing

`packages/backend/src/config.ts` validates:
- `NODE_ENV` (`development` | `production` | `test`)
- `PORT` (default 4000)
- `DB_FILE_NAME`
- `DB_MIGRATIONS_FOLDER`

`DB_FILE_NAME` and `DB_MIGRATIONS_FOLDER` are resolved to absolute paths.

### Existing env files

- `packages/backend/.env.development`
- `packages/backend/.env.test`
- `packages/frontend/.env`

## 8) Common change workflows

### API or schema changes

1. Update backend Drizzle schema in `packages/backend/src/database/schemas/*`.
2. Generate migration in backend package:
   - `pnpm --filter backend generate`
3. Update affected controller/service logic and tests.
4. Update frontend RTK Query types/interfaces if response payload changed.
5. Run checks (`typecheck`, `test`, and usually `lint`).

### New endpoint/module

1. Add service + controller under `packages/backend/src/<module>/`.
2. Register service/controller in `packages/backend/src/app.ts`.
3. Add tests for controller and service.
4. If frontend consumes it, add RTK Query endpoint and wire usage in view.

## 9) Practical guardrails for agents

### General guardrails

- Prefer root scripts for cross-package checks.
- Use package-scoped scripts (`--filter`) for targeted changes.
- Keep backend tests SQLite-safe assumptions intact (`maxWorkers: 1`).
- Keep API contracts synchronized between backend schemas and frontend interfaces.
- For DB schema edits, always commit matching migration files from `packages/backend/drizzle/`.
- Use only `pnpm`, do NOT use `npx`, `yarn` or `npm` unless instructed otherwise

### Tests-related guardrails

- Avoid mocking dependencies in tests unless keeping them unmocked requires huge setup (form over substance) or mocking is required for other reason (i.e. unavailable API or library explicitely not working in testing environment)
- Avoid `fireEvent` in frontend package tests and prefer user-event.
- `vitest` is configured in `globals` mode. Use `vitest` global rather than `vi` and do not import from `vitest`.
- Avoid ignoring eslint rules for whole file. Fix issues that can be easily fixed big overhead, and add inline ignore comments on the per-line basis
- When checking coverage, run `pnpm test:coverage` from repository root, without filtering for subpackages.
