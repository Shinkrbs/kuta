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

import { updateUserAction } from "@/lib/domain/actions/users/update_user.action";

const now = new Date("2026-11-28T00:00:00.000Z");
const adminSession: ActionSession = {
  user: {
    id: "usr_admin",
    name: "Admin",
    email: "admin@example.com",
    emailVerified: true,
    image: null,
    createdAt: now,
    updatedAt: now,
    role: USER_ROLE.ADMIN,
  },
  expired: false,
};

const updatedTarget: UserSelect = {
  id: "usr_target",
  name: "Updated User",
  email: "target@example.com",
  emailVerified: true,
  image: null,
  createdAt: now,
  updatedAt: now,
  role: USER_ROLE.USER,
};

function makeFormData(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

describe("updateUserAction() (admin)", () => {
  it("returns error when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await updateUserAction(
      makeFormData({ userId: "usr_target", name: "Updated User" }),
    );

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("returns error when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await updateUserAction(
      makeFormData({ userId: "usr_target", name: "Updated User" }),
    );

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      adminSession,
      USER_PERMISSION.USER_EDIT_ALL,
      USER_ACTION.UPDATE_ALL,
    );
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("rejects missing userId before calling updateUser", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });

    const result = await updateUserAction(makeFormData({ name: "Updated User" }));

    expect(result.ok).toBe(false);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("updates target userId and logs ALLOW with targetUserId", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.updateUser.mockResolvedValue(updatedTarget);

    const result = await updateUserAction(
      makeFormData({ userId: "usr_target", name: "Updated User" }),
    );

    expect(mocks.updateUser).toHaveBeenCalledWith({
      userId: "usr_target",
      name: "Updated User",
    });
    expect(result).toEqual({ ok: true, data: updatedTarget });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      targetUserId: "usr_target",
      action: USER_ACTION.UPDATE_ALL,
      role: USER_ROLE.ADMIN,
      success: true,
    });
  });

  it("logs DENY with admin userId and targetUserId when updateUser throws", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.updateUser.mockRejectedValue(new Error("User not found."));

    const result = await updateUserAction(
      makeFormData({ userId: "usr_target", name: "Updated User" }),
    );

    expect(result).toEqual({ ok: false, error: "User not found." });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      role: USER_ROLE.ADMIN,
      targetUserId: "usr_target",
      action: USER_ACTION.UPDATE_ALL,
      success: false,
      error: "User not found.",
    });
  });
});
