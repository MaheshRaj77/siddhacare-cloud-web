import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>401 — Session Required</CardTitle>
          <CardDescription>Your session is missing or has expired.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/login"
            className="inline-flex rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Sign in again
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
