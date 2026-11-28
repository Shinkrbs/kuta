import type {
  AuthSession,
  ActionSession,
  AuditAction,
  AuthResult,
  SignInInput,
  SignUpInput,
} from "@/lib/entities/auth.type";
import { hasPermission, type UserPermission } from "@/lib/entities/user.type";
import {
  getSessionFromHeadersUseCase,
  getSessionUseCase,
} from "@/lib/domain/usecases/auth/get_session.usecase";
import { signInUseCase } from "@/lib/domain/usecases/auth/sign_in.usecase";
import { signUpUseCase } from "@/lib/domain/usecases/auth/sign_up.usecase";
import { signOutUseCase } from "@/lib/domain/usecases/auth/sign_out.usecase";
import { getUserRoleUseCase } from "@/lib/domain/usecases/users/get_user_role.usecase";
import { logAction } from "@/lib/domain/usecases/auth/log_action.usecase";

export async function getSession(): Promise<AuthSession | null> {
  return getSessionUseCase();
}

export async function getSessionFromHeaders(
  requestHeaders: Headers,
): Promise<AuthSession | null> {
  return getSessionFromHeadersUseCase(requestHeaders);
}

export async function signUp(input: SignUpInput) {
  return signUpUseCase(input);
}

export async function signIn(input: SignInInput) {
  return signInUseCase(input);
}

export async function signOut() {
  return signOutUseCase();
}

export async function auth(): Promise<ActionSession | null> {
  const sessionData = await getSessionUseCase();
  if (!sessionData) return null;

  const expiresAt = new Date(sessionData.session.expiresAt).getTime();
  const expired = Date.now() >= expiresAt;

  const role = await getUserRoleUseCase(sessionData.user.id);
  if (!role) {
    return null;
  }

  return {
    user: {
      ...sessionData.user,
      role,
    },
    expired,
  };
}

export async function authenticateAction(
  userAction: AuditAction,
): Promise<AuthResult<ActionSession>> {
  const userSession = await auth();

  if (!userSession || userSession.expired) {
    await logAction({
      userId: "anon",
      action: userAction,
      success: false,
      error: "Authentication required.",
    });
    return { ok: false, error: "Authentication required." };
  }
  return { ok: true, data: userSession };
}

export async function authorizeAction(
  session: ActionSession,
  userPermission: UserPermission,
  userAction: AuditAction,
): Promise<AuthResult> {
  if (!hasPermission(session.user.role, userPermission)) {
    await logAction({
      userId: session.user.id,
      action: userAction,
      role: session.user.role,
      success: false,
      error: "Forbidden.",
    });
    return { ok: false, error: "Forbidden/Not Authorized for this action" };
  }
  return { ok: true, data: undefined };
}
