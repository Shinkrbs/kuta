"use server";

import {
  authenticateAction,
  authorizeAction,
} from "@/lib/domain/services/auth.service";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { getUserById } from "@/lib/domain/services/user.service";
import {
  USER_PERMISSION,
  USER_ACTION,
  type UserSelect,
  type UserResult,
} from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

export async function getUserProfileAction(): Promise<UserResult<UserSelect>> {
  const action = USER_ACTION.READ_SELF;
  const permission = USER_PERMISSION.USER_READ_SELF;
  let session: ActionSession | null = null;

  try {
    // Authenticate
    const authCheck = await authenticateAction(action);
    if (!authCheck.ok) return authCheck;
    session = authCheck.data;

    // Authorize
    const permCheck = await authorizeAction(session, permission, action);
    if (!permCheck.ok) return permCheck;

    const userProfile = await getUserById(session.user.id);
    await logAction({
      userId: session.user.id,
      action: action,
      role: session.user.role,
      success: true,
    });
    return { ok: true, data: userProfile };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error.";
    await logAction({
      userId: session?.user.id ?? "unknown",
      role: session?.user.role,
      action: action,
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
