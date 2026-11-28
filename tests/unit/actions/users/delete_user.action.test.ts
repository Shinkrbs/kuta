import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE, type UserSelect } from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  authenticateAction: vi.fn(),
  authorizeAction: vi.fn(),
  deleteUser: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  authenticateAction: mocks.authenticateAction,
  authorizeAction: mocks.authorizeAction,
}));
vi.mock("@/lib/domain/services/user.service", () => ({
  deleteUser: mocks.deleteUser,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import { deleteUserAction } from "@/lib/domain/actions/users/delete_user.action";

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

const deletedTarget: UserSelect = {
  id: "usr_target",
  name: "Target User",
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

describe("deleteUserAction() (admin)", () => {
  it("returns error when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await deleteUserAction(makeFormData({ userId: "usr_target" }));

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("returns error when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await deleteUserAction(makeFormData({ userId: "usr_target" }));

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      adminSession,
      USER_PERMISSION.USER_DELETE_ALL,
      USER_ACTION.DELETE_ALL,
    );
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("rejects blank userId before calling deleteUser", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });

    const result = await deleteUserAction(makeFormData({ userId: "   " }));

    expect(result.ok).toBe(false);
    expect(mocks.deleteUser).not.toHaveBeenCalled();
  });

  it("deletes parsed target userId (not admin's own ID) and logs ALLOW with targetUserId", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.deleteUser.mockResolvedValue(deletedTarget);

    const result = await deleteUserAction(makeFormData({ userId: "usr_target" }));

    expect(mocks.deleteUser).toHaveBeenCalledWith("usr_target");
    expect(result).toEqual({ ok: true, data: deletedTarget });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      targetUserId: "usr_target",
      action: USER_ACTION.DELETE_ALL,
      role: USER_ROLE.ADMIN,
      success: true,
    });
  });

  it("logs DENY with admin userId and targetUserId when deleteUser throws", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.deleteUser.mockRejectedValue(new Error("foreign key violation"));

    const result = await deleteUserAction(makeFormData({ userId: "usr_target" }));

    expect(result).toEqual({ ok: false, error: "An unexpected error occurred." });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      role: USER_ROLE.ADMIN,
      targetUserId: "usr_target",
      action: USER_ACTION.DELETE_ALL,
      success: false,
      error: "foreign key violation",
    });
  });
});
