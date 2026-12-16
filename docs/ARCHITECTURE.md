# SiddhaCare Cloud — Three-Repository Architecture

**Approved Baseline:** `5613fc7`  
**Supabase Cloud Project:** `yggajesqhwrqnminrlmv` (Migrations `01`–`06` deployed)

## 1. Repository Topology

| Repository                | Purpose                                                                      | Runtime                                |
| :------------------------ | :--------------------------------------------------------------------------- | :------------------------------------- |
| `siddha_clininc_CRM`      | Backend API, Worker, Drizzle ORM, Supabase migrations, RLS, RBAC/ABAC, Audit | Node.js 22+ (Fastify + Worker)         |
| `siddhacare-cloud-shared` | Framework-independent types, Zod schemas, API contracts, errors, utilities   | Private npm packages (`@siddhacare/*`) |
| `siddhacare-cloud-web`    | Next.js 16.5.2 App Router web console, Supabase SSR, `proxy.ts`, UI          | Vercel (Next.js)                       |

## 2. Authentication & Tenant Isolation Flow

1. User signs in via Supabase Auth in `siddhacare-cloud-web`.
2. Next.js 16 maintains SSR-compatible session cookies via `@supabase/ssr` and `src/proxy.ts`.
3. `siddhacare-cloud-web` sends the Supabase access token as `Authorization: Bearer <token>` to `NEXT_PUBLIC_API_URL`.
4. Fastify (`siddha_clininc_CRM/apps/api`) verifies the JWT against hosted Supabase JWKS (`SUPABASE_JWKS_URL`).
5. Backend resolves active `user_profiles` (`is_active`) and `clinic_memberships`, evaluates RBAC/ABAC permissions, and derives tenant context strictly from trusted membership (never from client-supplied tenant IDs).
6. Drizzle executes queries inside a transaction-scoped tenant context (`set_config`) with `prepare: false` for Supavisor transaction pooler compatibility.
7. PostgreSQL RLS and `FORCE ROW LEVEL SECURITY` enforce tenant isolation at the database layer.

## 3. Security Controls & Outstanding Hardening

- **Preserved Controls:** RLS, `FORCE RLS`, RBAC, ABAC, trusted membership tenant context, JWKS verification, audit logging with PHI/secret redaction, private storage design, and `user_profiles.is_active` disabled-account checks.
- **SEC-04 (JWT Revocation Window):** Access tokens remain valid until `exp` unless revoked/checked; backend enforces active profile and membership checks on every authenticated request, and short-lived JWT TTLs are recommended.
- **`/health/db` Hardening (Outstanding):**
  - Add an explicit query timeout so hung DB connections fail fast.
  - Return HTTP `503 Service Unavailable` when the database check is degraded/unreachable.
  - Restrict readiness/DB-health endpoint exposure to internal healthcheck networks or authenticated/admin callers in production.
