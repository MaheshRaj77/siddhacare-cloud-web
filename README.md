# SiddhaCare Cloud — Web Console (`siddhacare-cloud-web`)

Standalone Next.js 16.5.2 App Router frontend for SiddhaCare Cloud, independently deployable on Vercel.

## Stack

- Next.js 16.5.2 (App Router + `src/proxy.ts`)
- TypeScript 5.9 (strict)
- Tailwind CSS v4 + shadcn/ui components
- `@supabase/ssr` + `@supabase/supabase-js`
- Shared contracts from `siddhacare-cloud-shared` via private GitHub Packages (`@siddhacare/*`)
- Vitest + Playwright

## Local Development

```bash
cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

## Verification Commands

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
