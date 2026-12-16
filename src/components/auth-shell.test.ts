import { afterEach, describe, expect, it } from "vitest";
import { clearStoredSession, readStoredSession, writeStoredSession } from "./auth-shell";

describe("auth-shell session storage helpers", () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    Object.defineProperty(globalThis, "window", {
      value: originalWindow,
      configurable: true,
    });
  });

  it("writes, reads, and clears session state safely", () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        sessionStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => {
            store.set(k, v);
          },
          removeItem: (k: string) => {
            store.delete(k);
          },
        },
      },
      configurable: true,
    });

    writeStoredSession("jwt-123", "tenant-abc");
    expect(readStoredSession()).toEqual({ accessToken: "jwt-123", activeTenantId: "tenant-abc" });

    clearStoredSession();
    expect(readStoredSession()).toBeNull();
  });
});
