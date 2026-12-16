import { getSupabasePublicConfig } from "../env";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase SSR session cookies via `getClaims()` on every matched request.
 * Session refresh is NOT authorization; Fastify + PostgreSQL RLS remain authoritative.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!envUrl || !envKey) {
    return response;
  }

  const { url, publishableKey } = getSupabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: envUrl,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: envKey,
  });

  const refreshState = { refreshed: false };

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        const priorHeaders = new Headers(response.headers);
        response = NextResponse.next({ request });
        for (const [key, value] of priorHeaders.entries()) {
          response.headers.set(key, value);
        }
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        refreshState.refreshed = true;
      },
    },
  });

  // Validates JWT claims & triggers refresh when expired; never use getSession() here.
  await supabase.auth.getClaims();

  if (refreshState.refreshed) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie");
  }

  return response;
}
