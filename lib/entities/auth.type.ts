import type { session } from "@/database/schema/auth.schema";
import type { UserRole, UserSelect, UserAction } from "./user.type";
import { z } from "zod";

export type SessionSelect = typeof session.$inferSelect;
export type AuthUser = Omit<UserSelect, "role">;

export const signInSchema = z.object({
  email: z
    .string("Email is required.")
    .trim()
    .min(1, "Email is required.")
    .pipe(z.email("Please enter a valid email address.")),
  password: z.string("Password is required.").min(1, "Password is required."),
});

export const signUpSchema = z.object({
  name: z
    .string("Name is required.")
    .trim()
    .min(1, "Name is required.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string("Email is required.")
    .trim()
    .min(1, "Email is required.")
    .pipe(z.email("Please enter a valid email address.")),
  password: z
    .string("Password is required.")
    .min(8, "Password must be at least 8 characters."),
});

export const callbackURLSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (!val.startsWith("/") || /[\x00-\x1f\x7f]/.test(val)) return false;
    try {
      return new URL(val, "http://localhost").origin === "http://localhost";
    } catch {
      return false;
    }
  })
  .catch("/");

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type AuthSession = {
  user: AuthUser;
  session: SessionSelect;
};

export type ActionSession = {
  user: AuthUser & { role: UserRole };
  expired: boolean;
};

export type AuditAction = UserAction;

export type ActionLogEntry = {
  userId: string;
  action: AuditAction;
  role?: string;
  targetUserId?: string;
  success: boolean;
  error?: string;
};

export type AuthResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
