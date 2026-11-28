import type { user } from "@/database/schema/auth.schema";
import { z } from "zod";

export type UserSelect = typeof user.$inferSelect;
export type UserInsert = typeof user.$inferInsert;

export const updateUserProfileSchema = z.object({
  name: z
    .string("Name is required.")
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 or fewer."),
  image: z
    .string()
    .trim()
    .pipe(
      z.union([
        z.url({
          protocol: /^https?$/,
          message: "Image must be a valid http(s) URL.",
        }),
        z.literal(""),
      ]),
    )
    .transform((val) => (val === "" ? null : val))
    .optional(),
});

export const updateUserSchema = updateUserProfileSchema.extend({
  userId: z
    .string("Target user ID is required.")
    .trim()
    .min(1, "Target user ID is required."),
});

export const deleteUserSchema = z.object({
  userId: z
    .string("Target user ID is required.")
    .trim()
    .min(1, "Target user ID is required."),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type DeleteUserInput = z.infer<typeof deleteUserSchema>;

export const USER_ROLE = {
  ADMIN: "admin",
  USER: "user",
} as const;

export const USER_PERMISSION = {
  USER_READ_ALL: "user_read_all",
  USER_DELETE_ALL: "user_delete_all",
  USER_READ_SELF: "user_read_self",
  USER_DELETE_SELF: "user_delete_self",
  USER_EDIT_ALL: "user_edit_all",
  USER_EDIT_SELF: "user_edit_self",
  USER_ADD: "user_add",
} as const;

export const USER_ACTION = {
  LIST_ALL: "users:list_all",
  READ_SELF: "users:read_self",
  READ_ALL: "users:read_all",
  UPDATE_SELF: "users:update_self",
  UPDATE_ALL: "users:update_all",
  DELETE_ALL: "users:delete_all",
  DELETE_SELF: "users:delete_self",
} as const;

export const ROLE_PERMISSIONS: Record<UserRole, readonly UserPermission[]> = {
  [USER_ROLE.ADMIN]: [
    USER_PERMISSION.USER_READ_ALL,
    USER_PERMISSION.USER_READ_SELF,
    USER_PERMISSION.USER_DELETE_ALL,
    USER_PERMISSION.USER_DELETE_SELF,
    USER_PERMISSION.USER_EDIT_ALL,
    USER_PERMISSION.USER_EDIT_SELF,
    USER_PERMISSION.USER_ADD,
  ],
  [USER_ROLE.USER]: [
    USER_PERMISSION.USER_READ_SELF,
    USER_PERMISSION.USER_DELETE_SELF,
    USER_PERMISSION.USER_EDIT_SELF,
  ],
};

export type UserPermission =
  (typeof USER_PERMISSION)[keyof typeof USER_PERMISSION];

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];
export type UserAction = (typeof USER_ACTION)[keyof typeof USER_ACTION];

export function hasPermission(
  role: string,
  permission: UserPermission,
): boolean {
  const allowed = Object.hasOwn(ROLE_PERMISSIONS, role)
    ? ROLE_PERMISSIONS[role as UserRole]
    : undefined;
  return allowed ? allowed.includes(permission) : false;
}

export type UserResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
