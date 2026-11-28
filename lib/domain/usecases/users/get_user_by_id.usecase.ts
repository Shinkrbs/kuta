import type { UserSelect } from "@/lib/entities/user.type";
import { user } from "@/database/schema/auth.schema";
import { eq } from "drizzle-orm";
import { db } from "@/database";
import { cacheLife, cacheTag } from "next/cache";

export async function getUserByIdUseCase(userId: string): Promise<UserSelect> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user:${userId}`);

  const [result] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!result) {
    throw new Error("User not found.");
  }
  return result;
}
