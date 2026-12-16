"use client";

import { parseWebEnv } from "../lib/env";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui";
import { Activity, Building2, LogOut, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../lib/supabase/client";

export interface AuthorizedClinic {
  tenantId: string;
  slug: string;
  name: string;
  membershipId: string;
  roles: string[];
}

export interface ClientAuthState {
  accessToken: string;
  userId: string;
  email: string | null;
  clinics: AuthorizedClinic[];
  activeTenantId: string | null;
  roles: string[];
  permissions: string[];
}

const STORAGE_KEY = "siddhacare_auth_session";

export function readStoredSession(): { accessToken: string; activeTenantId?: string } | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { accessToken: string; activeTenantId?: string };
  } catch {
    return null;
  }
}

export function writeStoredSession(accessToken: string, activeTenantId?: string): void {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, activeTenantId }));
}

export function clearStoredSession(): void {
  window.sessionStorage.removeItem(STORAGE_KEY);
}

export function AuthShell() {
  const router = useRouter();
  const env = parseWebEnv({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  });

  const [state, setState] = useState<ClientAuthState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSession = async () => {
      let accessToken = readStoredSession()?.accessToken ?? null;
      const activeTenantId = readStoredSession()?.activeTenantId;

      if (!accessToken && process.env.NEXT_PUBLIC_SUPABASE_URL) {
        try {
          const supabase = createSupabaseBrowserClient();
          const { data } = await supabase.auth.getSession();
          accessToken = data.session?.access_token ?? null;
          if (accessToken) {
            writeStoredSession(accessToken, activeTenantId);
          }
        } catch {
          accessToken = null;
        }
      }

      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        const meRes = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (meRes.status === 401) {
          clearStoredSession();
          router.push("/unauthorized");
          return;
        }
        if (meRes.status === 403) {
          router.push("/forbidden");
          return;
        }
        if (!meRes.ok) {
          throw new Error("Failed to load user session");
        }
        const me = (await meRes.json()) as {
          userId: string;
          email: string | null;
          clinics: AuthorizedClinic[];
        };

        const targetTenantId = activeTenantId ?? me.clinics[0]?.tenantId ?? null;
        let roles: string[] = [];
        let permissions: string[] = [];

        if (targetTenantId) {
          const switchRes = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/switch-clinic`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ tenantId: targetTenantId }),
          });
          if (switchRes.ok) {
            const ctx = (await switchRes.json()) as { roles: string[]; permissions: string[] };
            roles = ctx.roles;
            permissions = ctx.permissions;
            writeStoredSession(accessToken, targetTenantId);
          }
        }

        setState({
          accessToken,
          userId: me.userId,
          email: me.email,
          clinics: me.clinics,
          activeTenantId: targetTenantId,
          roles,
          permissions,
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Session error");
      } finally {
        setLoading(false);
      }
    };

    void loadSession();
  }, [env.NEXT_PUBLIC_API_URL, router]);

  const handleSwitchClinic = async (tenantId: string) => {
    if (!state) return;
    const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/switch-clinic`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${state.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tenantId }),
    });
    if (res.status === 403) {
      router.push("/forbidden");
      return;
    }
    if (res.ok) {
      const ctx = (await res.json()) as { roles: string[]; permissions: string[] };
      writeStoredSession(state.accessToken, tenantId);
      setState({
        ...state,
        activeTenantId: tenantId,
        roles: ctx.roles,
        permissions: ctx.permissions,
      });
    }
  };

  const handleLogout = async () => {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      } catch {
        // Ignore if browser client is not configured
      }
    }
    if (state?.accessToken) {
      await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${state.accessToken}` },
      }).catch(() => undefined);
    }
    clearStoredSession();
    setState(null);
    router.push("/login");
    router.refresh();
  };

  const can = (perm: string) => state?.permissions.includes(perm) ?? false;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-900">
                {env.NEXT_PUBLIC_APP_NAME}
              </p>
              <p className="text-xs text-slate-500">Clinic Operations Console</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {state ? (
              <>
                {state.clinics.length > 0 ? (
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <Building2 className="h-4 w-4 text-emerald-700" />
                    <select
                      aria-label="Active clinic"
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
                      value={state.activeTenantId ?? ""}
                      onChange={(e) => {
                        void handleSwitchClinic(e.target.value);
                      }}
                    >
                      {state.clinics.map((c) => (
                        <option key={c.tenantId} value={c.tenantId}>
                          {c.name} ({c.roles.join(", ")})
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    void handleLogout();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        {loading ? (
          <p className="text-sm text-slate-500">Verifying session...</p>
        ) : error ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <ShieldAlert className="h-4 w-4" /> Session Error
              </CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
          </Card>
        ) : state ? (
          <>
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Authorized Clinic Workspace
                </h1>
                <p className="text-sm text-slate-600">
                  Signed in as <span className="font-medium">{state.email ?? state.userId}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {state.roles.map((role) => (
                  <Badge key={role}>{role}</Badge>
                ))}
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {can("appointments.read") ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Scheduling & Reception</CardTitle>
                    <CardDescription>Permitted via appointments.read</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Clinical scheduling modules unlock in Milestone M3.
                  </CardContent>
                </Card>
              ) : null}

              {can("staff.read") ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Staff & Roles</CardTitle>
                    <CardDescription>Permitted via staff.read</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Membership and role administration enforced via Fastify + RLS.
                  </CardContent>
                </Card>
              ) : null}

              {can("audit.read") ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Audit Log</CardTitle>
                    <CardDescription>Permitted via audit.read</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600">
                    Append-only security audit trail active for this tenant.
                  </CardContent>
                </Card>
              ) : null}
            </section>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Authentication Required</CardTitle>
              <CardDescription>
                Sign in with your clinic practitioner or staff credentials to access SiddhaCare
                Cloud.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/login"
                className="inline-flex rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Go to Sign In
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
