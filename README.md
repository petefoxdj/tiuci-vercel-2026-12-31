# TIUCI

TIUCI is an immersive, multilingual fashion commerce foundation for the Moroccan market.
It uses Next.js App Router, React, PostgreSQL, Prisma, Tailwind CSS, React Three Fiber, Zod,
and localized Arabic, French, and English routes.

## Local development

Requirements:

- Node.js 22.12 or newer
- PostgreSQL 16 or an independent hosted PostgreSQL database

Install the locked dependencies:

```powershell
npm ci
```

Copy the environment template:

```powershell
Copy-Item .env.example .env
```

The example admin credentials are intentionally blank. Set unique credentials in your
deployment environment; never use a sample/default password.

Start PostgreSQL locally with Docker:

```powershell
docker compose up -d
```

Configure `DATABASE_URL`, then generate Prisma and apply migrations:

```powershell
npm run db:generate
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/en`, `/fr`, `/ar`
- `/en/shop`, `/fr/shop`, `/ar/shop`
- `/en/bag`, `/fr/bag`, `/ar/bag`
- `/en/checkout`, `/fr/checkout`, `/ar/checkout`
- `/api/health`
- `/robots.txt`
- `/sitemap.xml`
- `/admin`

## Environment

- `DATABASE_URL`: independent PostgreSQL connection string
- `DIRECT_URL`: optional direct PostgreSQL URL for migrations when runtime uses a pooler
- `NEXT_PUBLIC_SITE_URL`: canonical public store URL
- `TIUCI_SHIPPING_MAD`: required flat shipping amount in MAD; checkout stays disabled until set
- `ADMIN_BASIC_USER`: temporary/basic protection user for `/admin`
- `ADMIN_BASIC_PASSWORD`: at least 16 characters

Never commit `.env` or real credentials.

## Authentication readiness

The customer account routes are intentionally protected and return a clear `503` until
secure customer authentication is configured. Guest COD checkout remains independent.

The `/admin` route requires `ADMIN_BASIC_USER` and a password of at least 12 characters.
Basic authentication is suitable only as a temporary bootstrap layer; replace it with
session-based authentication, password hashing, RBAC, CSRF protection, and audit logging
before customer or staff production use.

## Database

The initial migration is in `prisma/migrations/0_init/migration.sql`.
The build generates Prisma Client automatically. Set `DATABASE_URL` in Vercel before
enabling database-backed catalog, inventory, and checkout functionality.

For deployment:

```powershell
npm run db:generate
npm run db:deploy
npm run build
npm start
```

For Vercel, import the project root, choose the Next.js framework preset, and configure
the environment variables below under Project Settings → Environment Variables:

- `DATABASE_URL` — pooled PostgreSQL URL for application runtime
- `DIRECT_URL` — optional direct PostgreSQL URL for applying migrations
- `NEXT_PUBLIC_SITE_URL` — production origin, e.g. `https://your-store.vercel.app`
- `TIUCI_SHIPPING_MAD` — configured shipping price as MAD
- `ADMIN_BASIC_USER` and `ADMIN_BASIC_PASSWORD` — set unique values only if using the
  temporary admin gate

Apply the checked-in migration from a trusted deployment terminal/CI job using
`npm run db:deploy`. Do not run schema migrations from every serverless function or
implicitly from the Vercel build.

Vercel does not deploy a ZIP directly from its dashboard. Extract this archive and either
push the project to a Git provider connected to Vercel or deploy the extracted folder
with the Vercel CLI (`npx vercel`).

Real catalog records must be created through the future admin or controlled migrations.
The application intentionally does not seed fake products, reviews, stock, 3D models,
payment confirmations, or delivery tracking.

## Validation

```powershell
npm test
npm run typecheck
npm run lint
npm run build
```
