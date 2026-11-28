import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE } from "@/lib/entities/user.type";
import type { ActionSession, AuthSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  getSessionUseCase: vi.fn(),
  getSessionFromHeadersUseCase: vi.fn(),
  getUserRoleUseCase: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/usecases/auth/get_session.usecase", () => ({
  getSessionUseCase: mocks.getSessionUseCase,
  getSessionFromHeadersUseCase: mocks.getSessionFromHeadersUseCase,
}));
vi.mock("@/lib/domain/usecases/auth/sign_in.usecase", () => ({
  signInUseCase: vi.fn(),
}));
vi.mock("@/lib/domain/usecases/auth/sign_up.usecase", () => ({
  signUpUseCase: vi.fn(),
}));
vi.mock("@/lib/domain/usecases/auth/sign_out.usecase", () => ({
  signOutUseCase: vi.fn(),
}));
vi.mock("@/lib/domain/usecases/users/get_user_role.usecase", () => ({
  getUserRoleUseCase: mocks.getUserRoleUseCase,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import {
  auth,
  authenticateAction,
  authorizeAction,
} from "@/lib/domain/services/auth.service";

function makeAuthSession(expiresAt: Date): AuthSession {
  const now = new Date("2026-11-28T00:00:00.000Z");
  return {
    user: {
      id: "usr_1",
      name: "Ada",
      email: "ada@example.com",
      emailVerified: true,
      image: null,
      createdAt: now,
      updatedAt: now,
    },
    session: {
      id: "ses_1",
      expiresAt,
      token: "tok_1",
      createdAt: now,
      updatedAt: now,
      ipAddress: null,
      userAgent: null,
      userId: "usr_1",
    },
  };
}

describe("auth()", () => {
  it("returns null when there is no session", async () => {
    mocks.getSessionUseCase.mockResolvedValue(null);

    await expect(auth()).resolves.toBeNull();
    expect(mocks.getUserRoleUseCase).not.toHaveBeenCalled();
  });

  it("returns null when the user has no valid role in the database", async () => {
    mocks.getSessionUseCase.mockResolvedValue(
      makeAuthSession(new Date("2026-11-29T00:00:00.000Z")),
    );
    mocks.getUserRoleUseCase.mockResolvedValue(null);

    await expect(auth()).resolves.toBeNull();
  });

  it("sets expired=false before expiresAt and expired=true at or after expiresAt", async () => {
    vi.useFakeTimers();
    const expiresAt = new Date("2026-11-28T12:00:00.000Z");
    mocks.getSessionUseCase.mockResolvedValue(makeAuthSession(expiresAt));
    mocks.getUserRoleUseCase.mockResolvedValue(USER_ROLE.USER);

    vi.setSystemTime(new Date("2026-11-28T11:59:59.999Z"));
    const active = await auth();
    expect(active?.expired).toBe(false);
    expect(active?.user.role).toBe(USER_ROLE.USER);

    vi.setSystemTime(expiresAt);
    const atBoundary = await auth();
    expect(atBoundary?.expired).toBe(true);
  });
});

describe("authenticateAction()", () => {
  it("returns error and logs DENY when session is missing", async () => {
    mocks.getSessionUseCase.mockResolvedValue(null);

    const result = await authenticateAction(USER_ACTION.READ_SELF);

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "anon",
        action: USER_ACTION.READ_SELF,
        success: false,
      }),
    );
  });

  it("returns error and logs DENY when session is expired", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T12:00:00.000Z"));
    mocks.getSessionUseCase.mockResolvedValue(
      makeAuthSession(new Date("2026-11-28T11:00:00.000Z")),
    );
    mocks.getUserRoleUseCase.mockResolvedValue(USER_ROLE.USER);

    const result = await authenticateAction(USER_ACTION.READ_SELF);

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "anon",
        action: USER_ACTION.READ_SELF,
        success: false,
      }),
    );
  });

  it("returns ActionSession when authenticated and not expired", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T10:00:00.000Z"));
    mocks.getSessionUseCase.mockResolvedValue(
      makeAuthSession(new Date("2026-11-28T12:00:00.000Z")),
    );
    mocks.getUserRoleUseCase.mockResolvedValue(USER_ROLE.ADMIN);

    const result = await authenticateAction(USER_ACTION.LIST_ALL);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.user.id).toBe("usr_1");
      expect(result.data.user.role).toBe(USER_ROLE.ADMIN);
    }
    expect(mocks.logAction).not.toHaveBeenCalled();
  });
});

describe("authorizeAction()", () => {
  const userSession: ActionSession = {
    user: {
      ...makeAuthSession(new Date("2026-11-29T00:00:00.000Z")).user,
      role: USER_ROLE.USER,
    },
    expired: false,
  };

  it("returns error and logs DENY when role lacks the required permission", async () => {
    const result = await authorizeAction(
      userSession,
      USER_PERMISSION.USER_READ_ALL,
      USER_ACTION.LIST_ALL,
    );

    expect(result.ok).toBe(false);
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      action: USER_ACTION.LIST_ALL,
      role: USER_ROLE.USER,
      success: false,
      error: "Forbidden.",
    });
  });

  it("returns ok when role has the required permission", async () => {
    const result = await authorizeAction(
      userSession,
      USER_PERMISSION.USER_READ_SELF,
      USER_ACTION.READ_SELF,
    );

    expect(result).toEqual({ ok: true, data: undefined });
    expect(mocks.logAction).not.toHaveBeenCalled();
  });
});
