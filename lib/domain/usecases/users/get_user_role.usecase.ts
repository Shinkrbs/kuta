import { eq } from "drizzle-orm";
import { db } from "@/database";
import { user } from "@/database/schema/auth.schema";
import { USER_ROLE, type UserRole } from "@/lib/entities/user.type";

const VALID_ROLES = Object.values(USER_ROLE) as string[];
export async function getUserRoleUseCase(
  userId: string,
): Promise<UserRole | null> {
  const [row] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!row || !VALID_ROLES.includes(row.role)) {
    return null;
  }
  return row.role as UserRole;
}
