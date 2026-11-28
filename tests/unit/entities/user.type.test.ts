import { describe, expect, it } from "vitest";
import {
  USER_PERMISSION,
  USER_ROLE,
  deleteUserSchema,
  hasPermission,
  updateUserProfileSchema,
  updateUserSchema,
} from "@/lib/entities/user.type";

describe("hasPermission (RBAC matrix)", () => {
  it("grants admin all 7 USER_PERMISSION values", () => {
    for (const permission of Object.values(USER_PERMISSION)) {
      expect(hasPermission(USER_ROLE.ADMIN, permission)).toBe(true);
    }
  });

  it("grants regular user only _SELF permissions and denies _ALL and USER_ADD", () => {
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_READ_SELF)).toBe(true);
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_EDIT_SELF)).toBe(true);
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_DELETE_SELF)).toBe(true);

    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_READ_ALL)).toBe(false);
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_EDIT_ALL)).toBe(false);
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_DELETE_ALL)).toBe(false);
    expect(hasPermission(USER_ROLE.USER, USER_PERMISSION.USER_ADD)).toBe(false);
  });

  it("denies unknown, empty, or prototype-pollution role names", () => {
    expect(hasPermission("superadmin", USER_PERMISSION.USER_READ_SELF)).toBe(false);
    expect(hasPermission("", USER_PERMISSION.USER_READ_SELF)).toBe(false);
    expect(hasPermission("__proto__", USER_PERMISSION.USER_READ_SELF)).toBe(false);
    expect(hasPermission("constructor", USER_PERMISSION.USER_READ_ALL)).toBe(false);
  });
});

describe("updateUserProfileSchema", () => {
  it("trims valid name and keeps valid image URL", () => {
    const parsed = updateUserProfileSchema.safeParse({
      name: "  Ada Lovelace  ",
      image: "  https://example.com/avatar.png  ",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        name: "Ada Lovelace",
        image: "https://example.com/avatar.png",
      });
    }
  });

  it("transforms empty image string into null", () => {
    const parsed = updateUserProfileSchema.safeParse({
      name: "Ada",
      image: "   ",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ name: "Ada", image: null });
    }
  });

  it("strips extra privileged fields such as role (mass-assignment protection)", () => {
    const parsed = updateUserProfileSchema.safeParse({
      name: "Ada",
      role: "admin",
      id: "spoofed-id",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ name: "Ada" });
      expect("role" in parsed.data).toBe(false);
      expect("id" in parsed.data).toBe(false);
    }
  });

  it("rejects empty, whitespace-only, over-100-char, null, or File names", () => {
    expect(updateUserProfileSchema.safeParse({ name: "" }).success).toBe(false);
    expect(updateUserProfileSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(updateUserProfileSchema.safeParse({ name: "a".repeat(101) }).success).toBe(false);
    expect(updateUserProfileSchema.safeParse({ name: null }).success).toBe(false);
    expect(
      updateUserProfileSchema.safeParse({ name: new File(["x"], "a.png") }).success,
    ).toBe(false);
  });

  it("rejects non-URL and non-http(s) image values (XSS protection)", () => {
    expect(
      updateUserProfileSchema.safeParse({ name: "Ada", image: "not-a-url" }).success,
    ).toBe(false);
    expect(
      updateUserProfileSchema.safeParse({ name: "Ada", image: "javascript:alert(1)" }).success,
    ).toBe(false);
    expect(
      updateUserProfileSchema.safeParse({
        name: "Ada",
        image: "data:text/html,<script>alert(1)</script>",
      }).success,
    ).toBe(false);
    expect(
      updateUserProfileSchema.safeParse({
        name: "Ada",
        image: new File(["x"], "avatar.png"),
      }).success,
    ).toBe(false);
  });
});

describe("updateUserSchema & deleteUserSchema", () => {
  it("rejects blank or whitespace userId values", () => {
    expect(updateUserSchema.safeParse({ name: "Ada", userId: "" }).success).toBe(false);
    expect(updateUserSchema.safeParse({ name: "Ada", userId: "   " }).success).toBe(false);
    expect(deleteUserSchema.safeParse({ userId: "" }).success).toBe(false);
    expect(deleteUserSchema.safeParse({ userId: "   " }).success).toBe(false);
    expect(deleteUserSchema.safeParse({ userId: null }).success).toBe(false);
  });

  it("trims valid userId values", () => {
    const parsed = deleteUserSchema.safeParse({ userId: "  usr_123  " });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.userId).toBe("usr_123");
    }
  });
});
