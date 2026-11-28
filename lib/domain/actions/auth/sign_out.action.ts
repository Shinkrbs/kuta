"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/lib/domain/services/auth.service";

export async function signOutAction(): Promise<void> {
  await signOut();
  redirect("/auth/sign-in");
}
