import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { AuthSession } from "@/lib/entities/auth.type";

export async function getSessionFromHeadersUseCase(
  requestHeaders: Headers,
): Promise<AuthSession | null> {
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });
  return session as AuthSession | null;
}

export async function getSessionUseCase(): Promise<AuthSession | null> {
  const requestHeaders = await headers();
  return getSessionFromHeadersUseCase(requestHeaders);
}
