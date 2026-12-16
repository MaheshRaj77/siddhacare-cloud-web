import { describe, expect, it } from "vitest";
import { getSupabasePublicConfig } from "./env";

describe("@siddhacare/config/web", () => {
  it("validates public Supabase URL and publishable key", () => {
    const cfg = getSupabasePublicConfig({
      NEXT_PUBLIC_SUPABASE_URL: "https://yggajesqhwrqnminrlmv.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    });
    expect(cfg.url).toBe("https://yggajesqhwrqnminrlmv.supabase.co");
    expect(cfg.publishableKey).toBe("sb_publishable_test");
  });

  it("throws when required public Supabase variables are missing", () => {
    expect(() => getSupabasePublicConfig({})).toThrow("Missing NEXT_PUBLIC_SUPABASE_URL");
    expect(() =>
      getSupabasePublicConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://yggajesqhwrqnminrlmv.supabase.co",
      }),
    ).toThrow("Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  });
});
