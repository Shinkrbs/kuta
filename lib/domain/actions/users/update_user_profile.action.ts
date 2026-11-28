"use server";

import {
  authorizeAction,
  authenticateAction,
} from "@/lib/domain/services/auth.service";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";
import { updateUser } from "@/lib/domain/services/user.service";
import {
  USER_PERMISSION,
  USER_ACTION,
  type UserResult,
  type UserSelect,
  updateUserProfileSchema,
} from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

export async function updateUserProfileAction(
  formData: FormData,
): Promise<UserResult<UserSelect>> {
  const action = USER_ACTION.UPDATE_SELF;
  const permission = USER_PERMISSION.USER_EDIT_SELF;
  let session: ActionSession | null = null;

  try {
    // Authenticate
    const authCheck = await authenticateAction(action);
    if (!authCheck.ok) return authCheck;
    session = authCheck.data;

    // Authorization
    const permCheck = await authorizeAction(session, permission, action);
    if (!permCheck.ok) return permCheck;

    // zod validation
    const parsed = updateUserProfileSchema.safeParse({
      name: formData.get("name"),
      image: formData.get("image") ?? undefined,
    });

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid Input.",
      };
    }

    // Update here
    const updated = await updateUser({
      userId: session.user.id,
      ...parsed.data,
    });

    // Accounting (log here)
    await logAction({
      userId: session.user.id,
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
