import type { AuthMeResponse, AuthPermissionsResponse } from "@maheshraj77/api-contracts";
import { ApiClientError, type ApiErrorResponse } from "@maheshraj77/errors";
import { parseWebEnv } from "../env";

async function requestJson<T>(
  path: string,
  accessToken: string,
  extraHeaders?: Record<string, string>,
): Promise<T> {
  const env = parseWebEnv({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  });

  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...extraHeaders,
    },
  });

  if (!response.ok) {
    let errorBody: ApiErrorResponse | undefined;
    try {
      errorBody = (await response.json()) as ApiErrorResponse;
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new ApiClientError(
      response.status,
      errorBody?.error ?? "INTERNAL_SERVER_ERROR",
      errorBody?.message ?? `Request failed with status ${String(response.status)}`,
      errorBody?.requestId,
    );
  }

  return (await response.json()) as T;
}

export function fetchAuthMe(accessToken: string): Promise<AuthMeResponse> {
  return requestJson<AuthMeResponse>("/auth/me", accessToken);
}

export function fetchAuthPermissions(
  accessToken: string,
  tenantId: string,
): Promise<AuthPermissionsResponse> {
  return requestJson<AuthPermissionsResponse>("/auth/permissions", accessToken, {
    "x-tenant-id": tenantId,
  });
}
