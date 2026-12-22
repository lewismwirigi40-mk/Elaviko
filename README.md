# Elaviko

**Sell. Manage. Grow.**
Enabling Local and Venture Businesses through Integrated Knowledge and Operations.

Multi-tenant SaaS PWA for SMEs in Kenya and East Africa.

## Stack
- Frontend: Next.js (App Router) + TypeScript + Tailwind — http://localhost:3688
- Backend: Fastify + TypeScript + Prisma — http://localhost:5688
- DB: PostgreSQL 16 + pgvector — port 6799
- Real time: WebSockets + Web Push + in-app sound

## Prereqs
- Node 20.11+
- pnpm 9
- Docker Desktop (for Postgres)

## First run
```powershell
pnpm install
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm dev
Ports
Service	URL
Web	http://localhost:3688
API	http://localhost:5688
API health	http://localhost:5688/api/health
Postgres	localhost:6799
Rules
Never commit .env or secrets. .env.example lists every key.

M-Pesa credentials are added to .env after build — never in chat.

Every tenant row carries store_id, enforced by Postgres RLS.

All money actions are logged: actor, time, before, after.

Themes: light + dark on every page. EN/SW toggle for UI text.

"Powered by Meridian smartOS" on public marketing + company store only.
