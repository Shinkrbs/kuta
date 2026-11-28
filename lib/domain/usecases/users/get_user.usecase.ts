import type { UserSelect } from "@/lib/entities/user.type";
import { user } from "@/database/schema/auth.schema";
import { db } from "@/database";
import { cacheLife, cacheTag } from "next/cache";

export async function getUsersUseCase(): Promise<UserSelect[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("users");

  // shortcut: unbounded user list, add limit/offset pagination when building UsersTable
  const result = await db.select().from(user);
  return result;
}
