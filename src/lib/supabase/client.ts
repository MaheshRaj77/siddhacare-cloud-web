import { getSupabasePublicConfig } from "../env";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Creates a Supabase browser client using the validated public URL and publishable key.
 */
export function createSupabaseBrowserClient() {
  const { url, publishableKey } = getSupabasePublicConfig();
  return createBrowserClient(url, publishableKey);
}
