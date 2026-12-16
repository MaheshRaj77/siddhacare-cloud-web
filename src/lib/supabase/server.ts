import { getSupabasePublicConfig } from "../env";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Creates a request-scoped Supabase server client using Next.js async `cookies()`.
 * Never share this client across requests.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, publishableKey } = getSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch (error: unknown) {
          // Next.js throws when `cookies().set()` is called from a Server Component.
          // Proxy (`src/proxy.ts`) handles session cookie refreshes for those renders.
          const isReadOnlyServerComponentError =
            error instanceof Error &&
            error.message.includes(
              "Cookies can only be modified in a Server Action or Route Handler",
            );
          if (!isReadOnlyServerComponentError) {
            throw error;
          }
        }
      },
    },
  });
}
