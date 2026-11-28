"use server";

import { redirect } from "next/navigation";
import { signUp } from "@/lib/domain/services/auth.service";
import {
  callbackURLSchema,
  signUpSchema,
  type AuthResult,
} from "@/lib/entities/auth.type";

export async function signUpAction(
  _prevState: AuthResult | null,
  formData: FormData,
): Promise<AuthResult> {
  const callbackURL = callbackURLSchema.parse(formData.get("callbackURL"));
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Name, email, and password are required.",
    };
  }

  const result = await signUp(parsed.data);
  if (!result.ok) {
    return result;
  }

  redirect(callbackURL);
}
