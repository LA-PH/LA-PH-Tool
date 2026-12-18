# LA Elite Fitness & Power House — Gym Manager

A small web app for managing two gyms, **LA Elite Fitness** and **Power House**:

- **Owners** (Stella & Giannis) and **admin** (KK) sign in with a password to record income/cost
  entries per gym and view weekly/monthly/annual statistics (income, costs, profit, breakdowns by
  category, staff activity, and a side-by-side gym comparison).
- **7 staff members** (Varvouzos, Giannis K, Stella K, Semina, Anna, Katerina, Kiki) log their daily
  PT / Group / Reformer / Kids activity **without a password** — they just pick their name.
- Owners/admin can add, rename, or deactivate staff members at any time.
- Income/cost entries and activity logs can be exported as CSV (opens directly in Excel).

## Tech stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS)
- **Prisma 6** ORM — SQLite for local development and PostgreSQL for production
- **jose** for signed session cookies, **bcryptjs** for password hashing
- **Recharts** for the statistics dashboard charts

## Getting started (local development)

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create an untracked `.env` file containing a SQLite `DATABASE_URL`, a random
   `SESSION_SECRET`, and the three password hashes described below. Never use development
   credentials in production.

3. Create the local SQLite database and seed the two gyms + 7 staff members:

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Changing passwords

Passwords are never stored in plain text — only their bcrypt hash is stored in environment
variables. Each person has their own password, stored as `<NAME>_PASSWORD_HASH`
(`STELLA_PASSWORD_HASH`, `GIANNIS_PASSWORD_HASH`, `KK_PASSWORD_HASH`). To set a new password:

```bash
node -e "console.log(require('bcryptjs').hashSync('yourNewPassword', 10))"
```

Put the result in the matching `<NAME>_PASSWORD_HASH` variable in `.env` (or in your hosting
provider's environment variables for production). **Every `$` in the hash must be escaped as `\$`
in `.env` files**, because Next.js expands unescaped `$VAR` references in `.env` files — this
escaping is only needed in `.env` files, not when entering values directly in a hosting
provider's dashboard (e.g. Netlify/Vercel environment variable settings).

## Project structure

- `prisma/schema.prisma` — data model: `Gym`, `StaffMember`, `Transaction` (income/cost),
  `ActivityLog`, using SQLite for local development
- `prisma/postgres/schema.prisma` — the equivalent PostgreSQL model and production migrations;
  keep both schemas in sync when changing the data model
- `prisma/seed.ts` — seeds the two gyms and seven staff members
- `src/lib/` — database client, session/auth helpers, date-range helpers for stats, constants
- `src/app/staff` — public activity-logging form
- `src/app/owner` — password-protected dashboard, finance entry, staff management, CSV export
- `src/app/api` — REST API routes used by the pages above
- `src/proxy.ts` — redirects unauthenticated visitors away from `/owner/*` (Next 16's renamed
  `middleware.ts`); every protected API route also checks the session independently

## Deploying online (GitHub + Neon + Netlify)

The PostgreSQL migrations are separate from the local SQLite migrations. Neither deployment nor
seeding copies local entries to Neon. Back up existing data separately if it must be retained.

1. Create a Neon database and obtain its pooled and direct connection strings. Keep both secret.
2. In a separate PowerShell session, set `DIRECT_DATABASE_URL` and `DATABASE_URL` to the **direct**
   connection string, then run these commands against the intended database:

   ```powershell
   npx prisma generate --schema prisma/postgres/schema.prisma
   npx prisma migrate deploy --config prisma.postgres.config.ts
   npx prisma db seed --config prisma.postgres.config.ts
   ```

   Verify each command succeeds before continuing. These commands create tables and seed gym and
   staff records; run migrations deliberately, not as part of preview or production builds.
3. Import the GitHub repository into Netlify and set these project environment variables for
   builds and server functions:
   - `DATABASE_URL` — Neon's **pooled** connection string.
   - `SESSION_SECRET` — a newly generated random secret.
   - `STELLA_PASSWORD_HASH`, `GIANNIS_PASSWORD_HASH`, `KK_PASSWORD_HASH` — new password hashes.

   Do not commit credentials or use production secrets in preview environments. `npm run dev`
   generates the SQLite client; the production build generates the PostgreSQL client.
   Stop the development server before switching clients, especially on Windows.
4. Deploy and verify sign-in, data entry, filters, exports, and persistence. The staff entry form
   is public and permits anyone with its URL to submit entries under a staff member's name.

Configure backups and monitor hosting and database usage limits before relying on the app.
