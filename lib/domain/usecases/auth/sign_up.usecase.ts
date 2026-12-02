import { APIError } from "better-auth/api";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { AuthResult, SignUpInput } from "@/lib/entities/auth.type";

export async function signUpUseCase(input: SignUpInput): Promise<AuthResult> {
  try {
    await auth.api.signUpEmail({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
      },
      headers: await headers(),
    });
    updateTag("users");
    return { ok: true, data: undefined };
  } catch (error) {
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
      return {
        ok: false,
        error: error.body?.message || "Failed to create account.",
      };
    }
    console.error("[signUpUseCase]", error);
    return {
      ok: false,
      error: "Unable to create account right now. Please try again.",
    };
  }
}
