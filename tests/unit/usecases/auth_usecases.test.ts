import { APIError } from "better-auth/api";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  signInEmail: vi.fn(),
  signUpEmail: vi.fn(),
  signOut: vi.fn(),
  updateTag: vi.fn(),
}));

vi.mock("next/cache", () => ({
  updateTag: mocks.updateTag,
}));
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      signInEmail: mocks.signInEmail,
      signUpEmail: mocks.signUpEmail,
      signOut: mocks.signOut,
    },
  },
}));

import { signInUseCase } from "@/lib/domain/usecases/auth/sign_in.usecase";
import { signUpUseCase } from "@/lib/domain/usecases/auth/sign_up.usecase";

describe("auth use cases error sanitization", () => {
  it("masks raw Drizzle SQL errors on sign-up and logs them server-side", async () => {
    mocks.signUpEmail.mockRejectedValue(
      new Error('Failed query: select "id", "email" from "user" where "email" = $1'),
    );

    const result = await signUpUseCase({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
    });

    expect(result).toEqual({
      ok: false,
      error: "Unable to create account right now. Please try again.",
    });
    expect(console.error).toHaveBeenCalled();
  });

  it("masks raw Drizzle SQL errors on sign-in", async () => {
    mocks.signInEmail.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:5432"));

    const result = await signInUseCase({
      email: "ada@example.com",
      password: "password123",
    });

    expect(result).toEqual({
      ok: false,
      error: "Unable to sign in right now. Please try again.",
    });
  });

  it("preserves user-facing 4xx Better Auth APIError messages", async () => {
    mocks.signInEmail.mockRejectedValue(
      new APIError("UNAUTHORIZED", { message: "Invalid email or password" }),
    );

    const result = await signInUseCase({
      email: "ada@example.com",
      password: "wrong",
    });

    expect(result).toEqual({
      ok: false,
      error: "Invalid email or password",
    });
  });

  it("invalidates the 'users' cache tag after sign-up succeeds", async () => {
    mocks.signUpEmail.mockResolvedValue({ user: { id: "usr_new" } });

    const result = await signUpUseCase({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
    });

    expect(result).toEqual({ ok: true, data: undefined });
    expect(mocks.updateTag).toHaveBeenCalledWith("users");
  });
});
