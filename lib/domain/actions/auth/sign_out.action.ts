"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/lib/domain/services/auth.service";
import type { AuthResult } from "@/lib/entities/auth.type";

export async function signOutAction(): Promise<AuthResult> {
  const result = await signOut();
  if (!result.ok) {
    return result;
  }
  redirect("/auth/sign-in");
}
