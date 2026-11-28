import { db } from "@/database";
import { eq } from "drizzle-orm";
import type { UserSelect } from "@/lib/entities/user.type";
import { user } from "@/database/schema/auth.schema";
import { updateTag } from "next/cache";

export async function deleteUserUseCase(userId: string): Promise<UserSelect> {
  const [deleted] = await db
    .delete(user)
    .where(eq(user.id, userId))
    .returning();

  if (!deleted) {
    throw new Error("User not found.");
  }
  updateTag("users");
  updateTag(`user:${userId}`);
  return deleted;
}
