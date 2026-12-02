<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Kuta architecture guide for agents

This guide is for coding agents working in the Kuta repository. Use it to navigate the codebase, follow the request and security boundaries, and add features without breaking existing invariants. For local environment setup and onboarding steps, see `README.md`.

## Tech stack

Kuta uses the following core technologies:

- **Runtime and package manager:** Bun (`bun@1.3.14`)
- **Framework:** Next.js 16 (App Router with `cacheComponents: true` and `partialPrefetching: true`)
- **Database:** PostgreSQL 17 with Drizzle ORM (`database/`)
- **Authentication:** Better Auth (`lib/auth.ts`) with the Drizzle adapter and `nextCookies()`
- **Validation:** Zod v4 (`lib/entities/`)
- **Audit logging:** Axiom (`lib/axiom.ts`) deferred through Next.js `after()`
- **Testing:** Vitest (`vitest.config.mjs`)

## Request flow

Every read and write follows one unidirectional path so authentication, authorization, validation, and audit logging run consistently:

```text
app/ route -> components/pages/ -> Server Action (AAA) -> Service -> Use Case -> PostgreSQL / Better Auth / Axiom
```

## Directory layout

The following table maps each top-level folder or entry file to its responsibility:

| Path | Responsibility |
| :--- | :--- |
| `app/` | Thin Next.js App Router entry points (`page.tsx`, `layout.tsx`, `error.tsx`, `api/auth/[...all]/route.ts`). Each `page.tsx` imports and renders a single page component from `components/pages/`. |
| `components/` | Atomic Design UI (`atoms/`, `molecules/`, `organisms/`, `pages/`) and UI-only types (`components/entities/`). |
| `proxy.ts` | Layer 1 route guard. Passes `/api/auth/*` and public paths (`/`, `/docs`) through without a session lookup, redirects guests on protected routes to `/auth/sign-in` with `callbackURL`, and redirects signed-in users on `/auth/sign-in` and `/auth/sign-up` to `/dashboard`. |
| `lib/entities/` | Domain types, Zod input schemas, role-based access control (RBAC) constants (`USER_ROLE`, `USER_PERMISSION`, `USER_ACTION`, `ROLE_PERMISSIONS`), and `hasPermission()`. |
| `lib/domain/actions/` | Next.js Server Actions (`"use server"`), one operation per file. Protected actions run Authentication, Authorization, and Accounting (AAA), validate `FormData` with Zod, and return `AuthResult<T>` or `UserResult<T>`. |
| `lib/domain/services/` | Domain orchestration (`auth.service.ts`, `user.service.ts`) that coordinates use cases and AAA helpers (`auth()`, `authenticateAction()`, `authorizeAction()`). |
| `lib/domain/usecases/` | Single-operation calls to Drizzle ORM, Better Auth, or Axiom. Read use cases use `"use cache"` with `cacheLife()` and `cacheTag()`; write use cases call `updateTag()`. |
| `database/` | Drizzle PostgreSQL client singleton (`database/index.ts`) and schema slices re-exported from `database/schema/index.schema.ts`. |
| `drizzle/` | Generated SQL migrations applied by `scripts/migrate.mts`. |
| `tests/` | Vitest setup (`tests/setup.ts`), unit tests (`tests/unit/`), and integration test directory (`tests/integration/`). |

## Security and data invariants

Follow these rules whenever you add or modify code:

- **Enforce two-layer auth:** Keep `proxy.ts` as the fast route gate, and always call `authenticateAction()` and `authorizeAction()` inside every protected Server Action.
- **Validate at the boundary:** Parse all `FormData` inputs with Zod schemas from `lib/entities/` before calling services. Validate all post-auth redirect targets with `callbackURLSchema`.
- **Sanitize errors:** Never return raw database, Drizzle, or internal errors to the client. Log full error details server-side through `logAction()` or `console.error()`, and return safe messages.
- **Invalidate caches on every write:** When a use case creates, updates, or deletes a user, call `updateTag("users")` and, when applicable, `updateTag(\`user:${userId}\`)`.
- **Keep audit logging non-blocking:** Send audit events through `logAction()`, which flushes to Axiom inside Next.js `after()` and falls back to `console.error()` with the formatted audit line if Axiom fails.
- **Prevent redirect loops:** When a protected page fails a Layer 2 check (for example, `PrivatePage`), render an error or access-unavailable state instead of redirecting back to `/auth/sign-in` while a session cookie might still be active.

## Add a protected feature

To add a protected operation, follow these steps:

1. Define row types, Zod schemas, permissions, and audit action constants in `lib/entities/`.
2. Add single-operation database queries in `lib/domain/usecases/`. Use `"use cache"` with `cacheLife()` and `cacheTag()` for reads, and call `updateTag()` for writes.
3. Expose the domain operations in `lib/domain/services/`.
4. Create a one-operation Server Action in `lib/domain/actions/` that runs `authenticateAction()`, `authorizeAction()`, Zod validation, the service call, and `logAction()`.
5. Build UI components in `components/` and wire the route in `app/`.
6. Add unit tests under `tests/unit/` and run the checks in **Verify changes**.

## Verify changes

Run the following commands from the repository root after making changes:

| Command | Purpose |
| :--- | :--- |
| `bun run typecheck` | Checks TypeScript types (`tsc --noEmit`). |
| `bun run test` | Runs all Vitest suites once (`vitest run`). |
| `bun run test:unit` | Runs unit tests in `tests/unit/`. |
| `bun run lint` | Runs ESLint across the repository. |
| `bun run build` | Creates a production Next.js build. |
| `bun run db:generate` | Generates SQL migrations from `database/schema/index.schema.ts`. |
| `bun run db:migrate` | Applies pending SQL migrations in `drizzle/` to PostgreSQL. |
