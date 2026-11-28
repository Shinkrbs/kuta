import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE, type UserSelect } from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  authenticateAction: vi.fn(),
  authorizeAction: vi.fn(),
  getUserById: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  authenticateAction: mocks.authenticateAction,
  authorizeAction: mocks.authorizeAction,
}));
vi.mock("@/lib/domain/services/user.service", () => ({
  getUserById: mocks.getUserById,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import { getUserProfileAction } from "@/lib/domain/actions/users/get_user_profile.action";

const now = new Date("2026-11-28T00:00:00.000Z");
const userSession: ActionSession = {
  user: {
    id: "usr_1",
    name: "Ada",
    email: "ada@example.com",
    emailVerified: true,
    image: null,
    createdAt: now,
    updatedAt: now,
    role: USER_ROLE.USER,
  },
  expired: false,
};

const userRow: UserSelect = { ...userSession.user, role: USER_ROLE.USER };

describe("getUserProfileAction()", () => {
  it("returns error when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await getUserProfileAction();

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.getUserById).not.toHaveBeenCalled();
  });

  it("returns error when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await getUserProfileAction();

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      userSession,
      USER_PERMISSION.USER_READ_SELF,
      USER_ACTION.READ_SELF,
    );
    expect(mocks.getUserById).not.toHaveBeenCalled();
  });

  it("fetches session user's own profile and logs ALLOW", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.getUserById.mockResolvedValue(userRow);

    const result = await getUserProfileAction();

    expect(mocks.getUserById).toHaveBeenCalledWith("usr_1");
    expect(result).toEqual({ ok: true, data: userRow });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      action: USER_ACTION.READ_SELF,
      role: USER_ROLE.USER,
      success: true,
    });
  });

  it("preserves 'User not found.' and masks unknown errors while logging DENY", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.getUserById.mockRejectedValueOnce(new Error("User not found."));

    const notFound = await getUserProfileAction();
    expect(notFound).toEqual({ ok: false, error: "User not found." });

    mocks.getUserById.mockRejectedValueOnce(new Error("pg connection refused"));
    const unexpected = await getUserProfileAction();
    expect(unexpected).toEqual({ ok: false, error: "An unexpected error occurred." });
    expect(mocks.logAction).toHaveBeenLastCalledWith({
      userId: "usr_1",
      role: USER_ROLE.USER,
      action: USER_ACTION.READ_SELF,
      success: false,
      error: "pg connection refused",
    });
  });
});
