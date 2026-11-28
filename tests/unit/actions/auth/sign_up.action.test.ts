import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  signUp: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));
vi.mock("@/lib/domain/services/auth.service", () => ({
  signUp: mocks.signUp,
}));

import { signUpAction } from "@/lib/domain/actions/auth/sign_up.action";

function makeFormData(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

describe("signUpAction()", () => {
  it("returns validation error without redirecting when password is too short", async () => {
    const fd = makeFormData({
      name: "Ada",
      email: "ada@example.com",
      password: "short",
      callbackURL: "//evil.com",
    });

    const result = await signUpAction(null, fd);

    expect(result.ok).toBe(false);
    expect(mocks.signUp).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("returns service error directly when signUp fails", async () => {
    mocks.signUp.mockResolvedValue({ ok: false, error: "Email already exists." });
    const fd = makeFormData({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
      callbackURL: "/dashboard",
    });

    const result = await signUpAction(null, fd);

    expect(result).toEqual({ ok: false, error: "Email already exists." });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects to callbackURL on success", async () => {
    mocks.signUp.mockResolvedValue({ ok: true, data: undefined });
    const fd = makeFormData({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
      callbackURL: "/dashboard",
    });

    await expect(signUpAction(null, fd)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard",
    );
    expect(mocks.signUp).toHaveBeenCalledWith({
      name: "Ada",
      email: "ada@example.com",
      password: "password123",
    });
  });
});
