"use server";

import {
  authorizeAction,
  authenticateAction,
} from "@/lib/domain/services/auth.service";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { getUsers } from "@/lib/domain/services/user.service";
import {
  USER_PERMISSION,
  USER_ACTION,
  type UserResult,
  type UserSelect,
} from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

export async function getUsersAction(): Promise<UserResult<UserSelect[]>> {
  const action = USER_ACTION.LIST_ALL;
  const permission = USER_PERMISSION.USER_READ_ALL;
  let session: ActionSession | null = null;

  try {
    // Authenticate
    const authCheck = await authenticateAction(action);
    if (!authCheck.ok) return authCheck;
    session = authCheck.data;

    // Authorize
    const permCheck = await authorizeAction(session, permission, action);
    if (!permCheck.ok) return permCheck;

    //   Accounting (Log)
    const users = await getUsers();
    await logAction({
      userId: session.user.id,
      action: action,
      role: session.user.role,
      success: true,
    });
    return { ok: true, data: users };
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
    return { ok: false, error: "An unexpected error occurred." };
  }
}
