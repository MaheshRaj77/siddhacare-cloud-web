import { z } from "zod";

export const webEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("SiddhaCare Cloud"),
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:4000"),
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

export type WebEnv = z.infer<typeof webEnvSchema>;

/**
 * Validates and returns public Web environment variables.
 * Server-only secrets and schemas are excluded from this module.
 */
export function parseWebEnv(env: Record<string, string | undefined> = process.env): WebEnv {
  return webEnvSchema.parse(env);
}

/**
 * Resolves and validates required Supabase public URL and publishable key
 * for browser and SSR clients without unchecked non-null assertions.
 */
export function getSupabasePublicConfig(
  env: Record<string, string | undefined> = {
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
): { url: string; publishableKey: string } {
  const parsed = parseWebEnv(env);
  const url = parsed.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    parsed.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? parsed.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable");
  }
  if (!publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) environment variable",
    );
  }

  return { url, publishableKey };
}
