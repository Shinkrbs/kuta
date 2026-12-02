"use server";

import {
  authorizeAction,
  authenticateAction,
  signOut,
} from "@/lib/domain/services/auth.service";
import {
  USER_ACTION,
  USER_PERMISSION,
  type UserSelect,
  type UserResult,
} from "@/lib/entities/user.type";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { deleteUser } from "@/lib/domain/services/user.service";
import type { ActionSession } from "@/lib/entities/auth.type";

// Allows an authenticated user to delete their own account
export async function deleteUserSelfAction(): Promise<UserResult<UserSelect>> {
  const action = USER_ACTION.DELETE_SELF;
  const permission = USER_PERMISSION.USER_DELETE_SELF;
  let session: ActionSession | null = null;

  try {
    // Authenticate
    const authCheck = await authenticateAction(action);
    if (!authCheck.ok) return authCheck;
    session = authCheck.data;

    // Authorize
    const permCheck = await authorizeAction(session, permission, action);
    if (!permCheck.ok) return permCheck;

    const deleted = await deleteUser(session.user.id);
    await signOut();
    await logAction({
      userId: session.user.id,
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
