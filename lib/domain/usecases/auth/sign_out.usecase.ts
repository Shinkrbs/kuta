import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { AuthResult } from "@/lib/entities/auth.type";

export async function signOutUseCase(): Promise<AuthResult> {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });
    return { ok: true, data: undefined };
  } catch (error) {
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
      return {
        ok: false,
        error: error.body?.message || "Failed to sign out.",
      };
    }
    console.error("[signOutUseCase]", error);
    return { ok: false, error: "Unable to sign out right now. Please try again." };
  }
}
