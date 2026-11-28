"use client";

import { useActionState } from "react";
import type { AuthResult } from "@/lib/entities/auth.type";

type AuthFormAction = (
  prevState: AuthResult | null,
  formData: FormData,
) => Promise<AuthResult>;

export function useAuthForm(action: AuthFormAction) {
  const [state, formAction, isPending] = useActionState(action, null);
  const error = state && !state.ok ? state.error : undefined;
  return { error, formAction, isPending };
}
