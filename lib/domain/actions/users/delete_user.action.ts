"use server";

import {
  authorizeAction,
  authenticateAction,
} from "@/lib/domain/services/auth.service";
import {
  USER_ACTION,
  USER_PERMISSION,
  deleteUserSchema,
  type UserSelect,
  type UserResult,
} from "@/lib/entities/user.type";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { deleteUser } from "@/lib/domain/services/user.service";
import type { ActionSession } from "@/lib/entities/auth.type";

// Admin rights to delete a specific user
export async function deleteUserAction(
  formdata: FormData,
): Promise<UserResult<UserSelect>> {
  const action = USER_ACTION.DELETE_ALL;
  const permission = USER_PERMISSION.USER_DELETE_ALL;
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

    //  Validate inputs
    const parsed = deleteUserSchema.safeParse({
      userId: formdata.get("userId"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid input.",
      };
    }

    targetUserId = parsed.data.userId;
    const deleted = await deleteUser(targetUserId);
    await logAction({
      userId: session.user.id,
      targetUserId,
      action,
      role: session.user.role,
      success: true,
    });
    return { ok: true, data: deleted };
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
