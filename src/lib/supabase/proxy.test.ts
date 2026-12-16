import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const getClaimsMock = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(
    (
      _url: string,
      _key: string,
      options: {
        cookies: {
          getAll: () => Array<{ name: string; value: string }>;
          setAll: (
            cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>,
          ) => void;
        };
      },
    ) => {
      return {
        auth: {
          getClaims: async () => {
            const result = (await getClaimsMock()) as {
              refreshed?: boolean;
              claims?: { sub: string };
            };
            if (result.refreshed) {
              options.cookies.setAll([
                { name: "sb-access-token", value: "refreshed-jwt", options: { httpOnly: true } },
              ]);
            }
            return { data: result.claims ? { claims: result.claims } : null, error: null };
          },
        },
      };
    },
  ),
}));

describe("Supabase SSR proxy updateSession", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = originalKey;
    vi.clearAllMocks();
  });

  it("sets refreshed cookies and cache-protection headers when session refreshes", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://yggajesqhwrqnminrlmv.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    getClaimsMock.mockResolvedValue({ refreshed: true, claims: { sub: "user-1" } });

    const { updateSession } = await import("./proxy");
    const req = new NextRequest("http://localhost:3000/dashboard");
    const res = await updateSession(req);

    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("Vary")).toBe("Cookie");
    expect(res.cookies.get("sb-access-token")?.value).toBe("refreshed-jwt");
  });

  it("passes through unauthenticated requests without setting refresh cache headers", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://yggajesqhwrqnminrlmv.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    getClaimsMock.mockResolvedValue({ refreshed: false });

    const { updateSession } = await import("./proxy");
    const req = new NextRequest("http://localhost:3000/login");
    const res = await updateSession(req);

    expect(res.headers.get("Cache-Control")).toBeNull();
    expect(res.cookies.get("sb-access-token")).toBeUndefined();
  });
});
