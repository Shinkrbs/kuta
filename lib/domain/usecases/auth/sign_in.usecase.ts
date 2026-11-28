import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { AuthResult, SignInInput } from "@/lib/entities/auth.type";

export async function signInUseCase(input: SignInInput): Promise<AuthResult> {
  try {
    await auth.api.signInEmail({
      body: {
        email: input.email,
        password: input.password,
      },
      headers: await headers(),
    });
    return { ok: true, data: undefined };
  } catch (error) {
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
      return {
        ok: false,
        error: error.body?.message || "Invalid email or password.",
      };
    }
    console.error("[signInUseCase]", error);
    return {
      ok: false,
      error: "Unable to sign in right now. Please try again.",
    };
  }
}
