"use server";

import {
  authorizeAction,
  authenticateAction,
} from "@/lib/domain/services/auth.service";
import {
  USER_PERMISSION,
  USER_ACTION,
  updateUserSchema,
  type UserResult,
  type UserSelect,
} from "@/lib/entities/user.type";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { updateUser } from "@/lib/domain/services/user.service";
import type { ActionSession } from "@/lib/entities/auth.type";

export async function updateUserAction(
  formData: FormData,
): Promise<UserResult<UserSelect>> {
  const action = USER_ACTION.UPDATE_ALL;
  const permission = USER_PERMISSION.USER_EDIT_ALL;
  let session: ActionSession | null = null;
  let targetUserId: string | undefined;

  try {
    // Authenticate
    const authCheck = await authenticateAction(action);
    if (!authCheck.ok) return authCheck;
    session = authCheck.data;

    // Authorize
    const permCheck = await authorizeAction(session, permission, action);
    if (!permCheck.ok) return permCheck;

    // Validate inputs here
    const parsed = updateUserSchema.safeParse({
      name: formData.get("name"),
      image: formData.get("image") ?? undefined,
      userId: formData.get("userId"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input.",
      };
    }

    targetUserId = parsed.data.userId;

    // update user here
    const updated = await updateUser(parsed.data);
    await logAction({
      userId: session.user.id,
      targetUserId,
      action,
      role: session.user.role,
      success: true,
    });
    return { ok: true, data: updated };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error.";
    await logAction({
      userId: session?.user.id ?? "unknown",
      role: session?.user.role,
      targetUserId,
      action,
      success: false,
      error: message,
    });
    const publicError =
      message === "User not found."
        ? message
        : "An unexpected error occurred.";
    return { ok: false, error: publicError };
  }
}
