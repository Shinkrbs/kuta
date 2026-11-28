import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_PERMISSION, USER_ROLE, type UserSelect } from "@/lib/entities/user.type";
import type { ActionSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  authenticateAction: vi.fn(),
  authorizeAction: vi.fn(),
  getUsers: vi.fn(),
  logAction: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  authenticateAction: mocks.authenticateAction,
  authorizeAction: mocks.authorizeAction,
}));
vi.mock("@/lib/domain/services/user.service", () => ({
  getUsers: mocks.getUsers,
}));
vi.mock("@/lib/domain/usecases/auth/log_action.usecase", () => ({
  logAction: mocks.logAction,
}));

import { getUsersAction } from "@/lib/domain/actions/users/get_user.action";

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

const sampleUsers: UserSelect[] = [
  { ...adminSession.user, role: USER_ROLE.ADMIN },
];

describe("getUsersAction()", () => {
  it("returns error without calling getUsers when unauthenticated", async () => {
    mocks.authenticateAction.mockResolvedValue({
      ok: false,
      error: "Authentication required.",
    });

    const result = await getUsersAction();

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.getUsers).not.toHaveBeenCalled();
  });

  it("returns error without calling getUsers when unauthorized", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: false, error: "Forbidden." });

    const result = await getUsersAction();

    expect(result).toEqual({ ok: false, error: "Forbidden." });
    expect(mocks.authorizeAction).toHaveBeenCalledWith(
      adminSession,
      USER_PERMISSION.USER_READ_ALL,
      USER_ACTION.LIST_ALL,
    );
    expect(mocks.getUsers).not.toHaveBeenCalled();
  });

  it("returns users and logs ALLOW on happy path", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.getUsers.mockResolvedValue(sampleUsers);

    const result = await getUsersAction();

    expect(result).toEqual({ ok: true, data: sampleUsers });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      action: USER_ACTION.LIST_ALL,
      role: USER_ROLE.ADMIN,
      success: true,
    });
  });

  it("logs DENY with real userId and hides raw DB errors when getUsers throws", async () => {
    mocks.authenticateAction.mockResolvedValue({ ok: true, data: adminSession });
    mocks.authorizeAction.mockResolvedValue({ ok: true, data: undefined });
    mocks.getUsers.mockRejectedValue(new Error("relation \"user\" does not exist"));

    const result = await getUsersAction();

    expect(result).toEqual({ ok: false, error: "An unexpected error occurred." });
    expect(mocks.logAction).toHaveBeenCalledWith({
      userId: "usr_admin",
      role: USER_ROLE.ADMIN,
      action: USER_ACTION.LIST_ALL,
      success: false,
      error: "relation \"user\" does not exist",
    });
  });
});
