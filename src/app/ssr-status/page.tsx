import { parseWebEnv } from "../../lib/env";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SsrStatusPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  ) {
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims.sub) {
    redirect("/login");
  }

  const env = parseWebEnv({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  });

  let apiHealthStatus = "unreachable";
  try {
    const healthRes = await fetch(`${env.NEXT_PUBLIC_API_URL}/health`, {
      cache: "no-store",
    });
    if (healthRes.ok) {
      const health = (await healthRes.json()) as { status?: string };
      apiHealthStatus = health.status ?? "ok";
    }
  } catch {
    apiHealthStatus = "unreachable";
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-10">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Authenticated SSR Session Check</CardTitle>
            <Badge>Verified via getClaims()</Badge>
          </div>
          <CardDescription>
            Server-rendered using @supabase/ssr without querying protected clinical tables directly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-700">
          <p>
            <span className="font-medium">Subject (sub):</span> {data.claims.sub}
          </p>
          <p>
            <span className="font-medium">Fastify API Health:</span> {apiHealthStatus}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
