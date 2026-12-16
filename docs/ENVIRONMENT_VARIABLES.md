# SiddhaCare Cloud — Environment Variables

## 1. Frontend (`siddhacare-cloud-web` on Vercel)

Only public configuration may use the `NEXT_PUBLIC_` prefix.

| Variable                               | Prefix         | Scope           | Development                                | Preview                                    | Production                   |
| :------------------------------------- | :------------- | :-------------- | :----------------------------------------- | :----------------------------------------- | :--------------------------- |
| `NEXT_PUBLIC_APP_NAME`                 | `NEXT_PUBLIC_` | Browser & SSR   | `SiddhaCare Cloud`                         | `SiddhaCare Cloud (Preview)`               | `SiddhaCare Cloud`           |
| `NEXT_PUBLIC_API_URL`                  | `NEXT_PUBLIC_` | Browser & SSR   | `http://localhost:4000`                    | `https://staging-api.example.com`          | `https://api.example.com`    |
| `NEXT_PUBLIC_SUPABASE_URL`             | `NEXT_PUBLIC_` | Browser & SSR   | `https://yggajesqhwrqnminrlmv.supabase.co` | `https://yggajesqhwrqnminrlmv.supabase.co` | Production Supabase URL      |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `NEXT_PUBLIC_` | Browser & SSR   | Cloud publishable key                      | Cloud publishable key                      | Production publishable key   |
| `NPM_TOKEN`                            | _(none)_       | Build-time only | Local `.npmrc` env                         | Vercel Build Env (Encrypted)               | Vercel Build Env (Encrypted) |

**Prohibited in Frontend:** `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, Supabase secret keys, `SUPABASE_JWT_SECRET`, and all backend environment variables.

## 2. Backend (`siddha_clininc_CRM` — API & Worker)

| Variable                    | Service     | Notes                                                                    |
| :-------------------------- | :---------- | :----------------------------------------------------------------------- |
| `NODE_ENV`                  | API, Worker | `development` / `test` / `production`                                    |
| `LOG_LEVEL`                 | API, Worker | `info` (default)                                                         |
| `API_HOST` / `API_PORT`     | API         | `0.0.0.0` / `4000`                                                       |
| `CORS_ORIGIN`               | API         | Comma-separated explicit origins (never `*` with credentials)            |
| `DATABASE_URL`              | API, Worker | Hosted Supabase PostgreSQL connection string (`yggajesqhwrqnminrlmv`)    |
| `SUPABASE_URL`              | API         | `https://yggajesqhwrqnminrlmv.supabase.co`                               |
| `SUPABASE_ANON_KEY`         | API         | Public/anon key for client-context operations if needed                  |
| `SUPABASE_SERVICE_ROLE_KEY` | API         | Server-only privileged key (never expose to frontend)                    |
| `SUPABASE_JWKS_URL`         | API         | `https://yggajesqhwrqnminrlmv.supabase.co/auth/v1/.well-known/jwks.json` |
| `WORKER_POLL_INTERVAL_MS`   | Worker      | Default `5000`                                                           |
| `WORKER_CONCURRENCY`        | Worker      | Default `2`                                                              |
| `NPM_TOKEN`                 | CI / Build  | Private GitHub Packages read token                                       |
