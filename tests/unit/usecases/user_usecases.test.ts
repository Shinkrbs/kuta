import { describe, expect, it, vi } from "vitest";
import { USER_ROLE, type UserSelect } from "@/lib/entities/user.type";

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  updateTag: vi.fn(),
}));

vi.mock("@/database", () => ({
  db: {
    select: mocks.select,
    update: mocks.update,
    delete: mocks.delete,
  },
}));
vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
}));

import { getUserRoleUseCase } from "@/lib/domain/usecases/users/get_user_role.usecase";
import { updateUserUseCase } from "@/lib/domain/usecases/users/update_user.usecase";
import { deleteUserUseCase } from "@/lib/domain/usecases/users/delete_user.usecase";

const now = new Date("2026-11-28T00:00:00.000Z");
const userRow: UserSelect = {
  id: "usr_1",
  name: "Ada",
  role: USER_ROLE.USER,
  email: "ada@example.com",
  emailVerified: true,
  image: null,
  createdAt: now,
  updatedAt: now,
};

function mockSelectResult(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ limit }));
  const from = vi.fn(() => ({ where }));
  mocks.select.mockReturnValue({ from });
}

describe("user use cases", () => {
  it("getUserRoleUseCase returns valid roles and null for unknown or missing roles", async () => {
    mockSelectResult([{ role: USER_ROLE.ADMIN }]);
    await expect(getUserRoleUseCase("usr_1")).resolves.toBe(USER_ROLE.ADMIN);

    mockSelectResult([{ role: "superadmin" }]);
    await expect(getUserRoleUseCase("usr_1")).resolves.toBeNull();

    mockSelectResult([]);
    await expect(getUserRoleUseCase("usr_missing")).resolves.toBeNull();
  });

  it("updateUserUseCase omits image when undefined, updates tags, and throws when missing", async () => {
    const returning = vi.fn().mockResolvedValue([userRow]);
    const where = vi.fn(() => ({ returning }));
    const set = vi.fn(() => ({ where }));
    mocks.update.mockReturnValue({ set });

    const updated = await updateUserUseCase({ userId: "usr_1", name: "Ada" });

    expect(set).toHaveBeenCalledWith({ name: "Ada" });
    expect(mocks.updateTag).toHaveBeenCalledWith("users");
    expect(mocks.updateTag).toHaveBeenCalledWith("user:usr_1");
    expect(updated).toEqual(userRow);

    returning.mockResolvedValueOnce([]);
    await expect(
      updateUserUseCase({ userId: "usr_missing", name: "Ada", image: null }),
    ).rejects.toThrow("User not found.");
    expect(set).toHaveBeenLastCalledWith({ name: "Ada", image: null });
  });

  it("deleteUserUseCase deletes the row, updates tags, and throws when missing", async () => {
    const returning = vi.fn().mockResolvedValue([userRow]);
    const where = vi.fn(() => ({ returning }));
    mocks.delete.mockReturnValue({ where });

    const deleted = await deleteUserUseCase("usr_1");

    expect(deleted).toEqual(userRow);
    expect(mocks.updateTag).toHaveBeenCalledWith("users");
    expect(mocks.updateTag).toHaveBeenCalledWith("user:usr_1");

    returning.mockResolvedValueOnce([]);
    await expect(deleteUserUseCase("usr_missing")).rejects.toThrow("User not found.");
  });
});
