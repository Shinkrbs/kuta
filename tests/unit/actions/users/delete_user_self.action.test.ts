import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE, type UserSelect } from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  authenticateAction: vi.fn(),
  authorizeAction: vi.fn(),
  signOut: vi.fn(),
  deleteUser: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  authenticateAction: mocks.authenticateAction,
  authorizeAction: mocks.authorizeAction,
  signOut: mocks.signOut,
}));
vi.mock("@/lib/domain/services/user.service", () => ({
  deleteUser: mocks.deleteUser,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import { deleteUserSelfAction } from "@/lib/domain/actions/users/delete_user_self.action";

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

const deletedRow: UserSelect = { ...userSession.user, role: USER_ROLE.USER };

describe("deleteUserSelfAction()", () => {
  it("returns error when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await deleteUserSelfAction();

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("returns error when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await deleteUserSelfAction();

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      userSession,
      USER_PERMISSION.USER_DELETE_SELF,
      USER_ACTION.DELETE_SELF,
    );
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("deletes session.user.id and logs ALLOW", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.deleteUser.mockResolvedValue(deletedRow);

    const result = await deleteUserSelfAction();

    expect(mocks.deleteUser).toHaveBeenCalledWith("usr_1");
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: true, data: deletedRow });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      action: USER_ACTION.DELETE_SELF,
      role: USER_ROLE.USER,
      success: true,
    });
  });

  it("logs DENY with real userId and returns safe error when deleteUser throws", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.deleteUser.mockRejectedValue(new Error("DB error"));

    const result = await deleteUserSelfAction();

    expect(result).toEqual({ ok: false, error: "An unexpected error occurred." });
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      role: USER_ROLE.USER,
      action: USER_ACTION.DELETE_SELF,
      success: false,
      error: "DB error",
    });
  });
});
