import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE, type UserSelect } from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  authenticateAction: vi.fn(),
  authorizeAction: vi.fn(),
  updateUser: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  authenticateAction: mocks.authenticateAction,
  authorizeAction: mocks.authorizeAction,
}));
vi.mock("@/lib/domain/services/user.service", () => ({
  updateUser: mocks.updateUser,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import { updateUserProfileAction } from "@/lib/domain/actions/users/update_user_profile.action";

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

const updatedRow: UserSelect = {
  ...userSession.user,
  name: "Ada Byron",
  role: USER_ROLE.USER,
};

function makeFormData(entries: Record<string, string | File>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

describe("updateUserProfileAction()", () => {
  it("returns error when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await updateUserProfileAction(makeFormData({ name: "Ada" }));

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("returns error when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await updateUserProfileAction(makeFormData({ name: "Ada" }));

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      userSession,
      USER_PERMISSION.USER_EDIT_SELF,
      USER_ACTION.UPDATE_SELF,
    );
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("rejects invalid FormData before calling updateUser", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });

    const result = await updateUserProfileAction(
      makeFormData({ name: "   ", image: "not-a-url" }),
    );

    expect(result.ok).toBe(false);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("updates session.user.id with validated input and logs ALLOW", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.updateUser.mockResolvedValue(updatedRow);

    const result = await updateUserProfileAction(
      makeFormData({ name: "  Ada Byron  ", image: "" }),
    );

    expect(mocks.updateUser).toHaveBeenCalledWith({
      userId: "usr_1",
      name: "Ada Byron",
      image: null,
    });
    expect(result).toEqual({ ok: true, data: updatedRow });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      action: USER_ACTION.UPDATE_SELF,
      role: USER_ROLE.USER,
      success: true,
    });
  });

  it("logs DENY with real userId and returns safe error when updateUser throws", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: userSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.updateUser.mockRejectedValue(new Error("DB write failed"));

    const result = await updateUserProfileAction(makeFormData({ name: "Ada" }));

    expect(result).toEqual({ ok: false, error: "An unexpected error occurred." });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_1",
      role: USER_ROLE.USER,
      action: USER_ACTION.UPDATE_SELF,
      success: false,
      error: "DB write failed",
    });
  });
});
