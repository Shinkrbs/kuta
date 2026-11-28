"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/lib/domain/services/auth.service";
import {
  callbackURLSchema,
  signInSchema,
  type AuthResult,
} from "@/lib/entities/auth.type";

export async function signInAction(
  _prevState: AuthResult | null,
  formData: FormData,
): Promise<AuthResult> {
  const callbackURL = callbackURLSchema.parse(formData.get("callbackURL"));
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Email and password are required.",
    };
  }

  const result = await signIn(parsed.data);
  if (!result.ok) {
    return result;
  }

  redirect(callbackURL);
}
