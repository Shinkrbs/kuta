<p align="center">
  <img src="./public/logo.svg" alt="Kuta logo" width="96" height="96" />
</p>

# Kuta

Kuta (*Filipino for "fortress" or "bastion"*) is a security-first, test-driven Next.js architecture template for TypeScript developers building full-stack web applications. It provides a pre-wired foundation with Bun, Next.js 16, Drizzle ORM, Dockerized PostgreSQL, Better Auth, role-based access control (RBAC), Axiom audit logging, and Vitest.

Use this README to run Kuta locally, verify the test suite, and navigate the repository. Production deployment configuration and external OAuth or email providers are out of scope for this guide.

## Before you begin

Install the following tools before you start:

* [Bun](https://bun.sh) (package manager and script runner)
* [Docker](https://www.docker.com) with Docker Compose (runs PostgreSQL 17 locally)
* Optional: An [Axiom](https://axiom.co) account and ingest token if you want audit logs sent outside your local console

## Get started

Follow these steps to run Kuta locally and verify authentication and tests:

1. Install dependencies from the repository root:

   ```bash
   bun install
   ```

2. Create a local `.env` file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Open `.env` and set the required values:

   ```dotenv
   DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@localhost:5432/DB_NAME"
   BETTER_AUTH_SECRET="AUTH_SECRET"
   BETTER_AUTH_URL="http://localhost:3000"

   POSTGRES_USER="DB_USER"
   POSTGRES_PASSWORD="DB_PASSWORD"
   POSTGRES_DB="DB_NAME"

   AXIOM_TOKEN="AXIOM_API_TOKEN"
   AXIOM_DATASET="AXIOM_DATASET_NAME"
   ```

   Replace the placeholders with your values:
   * `DB_USER`, `DB_PASSWORD`, and `DB_NAME`: Local PostgreSQL credentials shared by Docker Compose and Drizzle ORM.
   * `AUTH_SECRET`: A random secret string of at least 32 characters for signing session cookies.
   * `AXIOM_API_TOKEN` and `AXIOM_DATASET_NAME`: Optional. Omit `AXIOM_TOKEN` to fall back to console audit logging during local development.

4. Start PostgreSQL in Docker:

   ```bash
   docker compose up -d
   ```

5. Apply database migrations:

   ```bash
   bun run db:migrate
   ```

6. Start the development server:

   ```bash
   bun run dev
   ```

7. Confirm that the setup works:
   a. Open `http://localhost:3000` in your browser to view the Kuta starter page.
   b. Open `http://localhost:3000/auth/sign-up`, create an account, and confirm that you land on `http://localhost:3000/dashboard`.
   c. Run `bun run test` in a terminal and confirm that all Vitest suites pass.

## Architecture overview

Every read and write follows one request path so security checks and audit logs run consistently:

```text
app/ route -> components/pages/ -> Server Action (AAA) -> Service -> Use Case -> PostgreSQL
```

Kuta enforces authentication in two layers:

* **Layer 1 (`proxy.ts`):** Checks for an active, unexpired session cookie at the request boundary. Public routes (`/`, `/docs`) pass through, auth routes (`/auth/sign-in`, `/auth/sign-up`) redirect signed-in users to `/dashboard`, and protected routes redirect guests to `/auth/sign-in` with the original path and query string preserved in `callbackURL`.
* **Layer 2 (Server Actions):** Runs explicit Authentication, Authorization, and Accounting (AAA) inside every protected action in `lib/domain/actions/`, validates `FormData` with Zod schemas from `lib/entities/`, and flushes audit events to Axiom in the background through Next.js `after()`.

## Repository layout

The following directory tree shows where each layer lives:

```text
kuta/
├── app/
│   ├── (public)/             # Public routes: /auth/sign-in, /auth/sign-up, /docs
│   ├── (private)/            # Protected routes: /dashboard
│   ├── api/auth/[...all]/    # Better Auth HTTP route handler
│   ├── error.tsx             # Global React error boundary
│   └── page.tsx              # Landing page (imports only LandingPage)
├── components/
│   ├── atoms/                # BrandMark, Button, Input, StatusPill
│   ├── molecules/            # ConfirmDialog, FolderTreeRow, FormAlert, SignOutButton, StartStepsList
│   ├── organisms/            # DocsComingSoonCard, ErrorCard, PrivateWelcomeCard, SignInForm, SignUpForm, StarterHeader, StarterIntro, StarterSpecCard
│   ├── pages/                # Route-level page compositions imported by app/
│   └── entities/             # UI-only types and display constants
├── lib/
│   ├── auth.ts               # Better Auth server instance
│   ├── axiom.ts              # Axiom client singleton
│   ├── hooks/                # Shared React client hooks
│   ├── entities/             # Domain row types, Zod schemas, RBAC matrix, and audit types
│   └── domain/
│       ├── actions/          # Server Actions (one operation per file)
│       ├── services/         # Domain orchestration and AAA guards
│       └── usecases/         # Single-operation Drizzle, Better Auth, and Axiom calls
├── database/
│   ├── index.ts              # Drizzle PostgreSQL client singleton
│   └── schema/               # Multi-file Drizzle schema slices and barrel file
├── drizzle/                  # Generated SQL migrations
├── scripts/
│   └── migrate.mts           # Programmatic migration runner
├── tests/                    # Vitest setup and unit/feature test suites
├── proxy.ts                  # Layer 1 route guard
├── compose.yml               # Local PostgreSQL 17 container (localhost-only)
└── vitest.config.mjs         # Vitest configuration
```

## Available scripts

The following table lists every script defined in `package.json`:

| Command | Purpose |
| :--- | :--- |
| `bun run dev` | Starts the Next.js development server on `http://localhost:3000`. |
| `bun run build` | Creates a production build. |
| `bun run start` | Runs the production server after `bun run build`. |
| `bun run lint` | Runs ESLint across the repository. |
| `bun run typecheck` | Runs TypeScript type checking (`tsc --noEmit`). |
| `bun run test` | Runs all Vitest suites once. |
| `bun run test:watch` | Runs Vitest in interactive watch mode for test-driven development. |
| `bun run test:unit` | Runs unit and feature contract tests in `tests/unit/`. |
| `bun run test:integration` | Runs database integration tests in `tests/integration/`. |
| `bun run test:coverage` | Runs Vitest with V8 coverage reporting. |
| `bun run db:generate` | Generates SQL migrations from `database/schema/index.schema.ts`. |
| `bun run db:migrate` | Applies pending SQL migrations from `drizzle/` to PostgreSQL. |
| `bun run db:push` | Pushes schema changes directly in local development without generating SQL files. |
| `bun run db:studio` | Opens Drizzle Studio in your browser to inspect database tables. |

## Further reading

Explore the official documentation for the core libraries used in Kuta:

* [Next.js App Router documentation](https://nextjs.org/docs/app) — routing, Server Actions, `"use cache"`, and `proxy.ts`.
* [Drizzle ORM PostgreSQL documentation](https://orm.drizzle.team/docs/get-started-postgresql) — schema definitions, queries, and migrations.
* [Better Auth documentation](https://www.better-auth.com/docs/installation) — authentication, session management, and the Drizzle adapter.
* [Zod documentation](https://zod.dev) — runtime schema validation for `FormData` and inputs.
* [Axiom documentation](https://axiom.co/docs) — dataset setup, scoped API tokens, and Axiom Processing Language (APL) queries.
* [Vitest documentation](https://vitest.dev/guide/) — unit and feature testing with mocking and coverage.
