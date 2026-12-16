# SiddhaCare Cloud — Vercel Deployment Guide (`siddhacare-cloud-web`)

## 1. Project Settings

- **Repository:** `MaheshRaj77/siddhacare-cloud-web`
- **Framework Preset:** Next.js (`16.5.2`)
- **Root Directory:** `.` (repository root)
- **Node.js Version:** `22.x` (pinned in `package.json` `engines.node`)
- **Package Manager:** `pnpm@10.28.1`
- **Install Command:** `pnpm install --frozen-lockfile`
- **Build Command:** `pnpm build`

## 2. Private Package Registry Authentication (`NPM_TOKEN`)

`siddhacare-cloud-web` consumes `@maheshraj77/*` packages from GitHub Packages via `.npmrc`:

```ini
@maheshraj77:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

In Vercel **Project Settings → Environment Variables**, configure `NPM_TOKEN` (a GitHub PAT with `read:packages` scope) for **Development**, **Preview**, and **Production** (marked Sensitive / Encrypted). Never prefix `NPM_TOKEN` with `NEXT_PUBLIC_`, and never commit tokens to `.npmrc`.

## 3. Environment Variables

Set per environment (Development, Preview, Production):

- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_API_URL` (HTTPS URL of the deployed Fastify API; never `localhost` in Preview/Production)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NPM_TOKEN` (build-time only)

## 4. Next.js 16 & Security Checklist

- `src/proxy.ts` handles SSR cookie refresh via `@supabase/ssr`.
- `/ssr-status` uses `export const dynamic = "force-dynamic"` and `supabase.auth.getClaims()`.
- `poweredByHeader: false` is enabled in `next.config.ts`.
- No server-only secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) exist in `siddhacare-cloud-web`.
- Note: No Vercel deployment has been executed during this migration; build readiness was verified locally with `pnpm build`.
