import { db } from "@/database";
import { eq } from "drizzle-orm";
import { user } from "@/database/schema/auth.schema";
import type { UserSelect, UpdateUserInput} from "@/lib/entities/user.type";
import { updateTag } from "next/cache";

export async function updateUserUseCase(input: UpdateUserInput): Promise<UserSelect> {
  const [updated] = await db
    .update(user)
    .set({
      name: input.name,
      ...(input.image !== undefined ? { image: input.image } : {}),
    })
    .where(eq(user.id, input.userId))
    .returning();

  if (!updated) {
    throw new Error("User not found.");
  }

  updateTag("users");
  updateTag(`user:${input.userId}`);
  return updated;
}
