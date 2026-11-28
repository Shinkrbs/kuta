import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  signIn: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));
vi.mock("@/lib/domain/services/auth.service", () => ({
  signIn: mocks.signIn,
}));

import { signInAction } from "@/lib/domain/actions/auth/sign_in.action";

function makeFormData(entries: Record<string, string | File>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

describe("signInAction()", () => {
  it("returns validation error without redirecting when FormData is invalid", async () => {
    const fd = makeFormData({
      email: "bad-email",
      password: "secret",
      callbackURL: "//evil.com",
    });

    const result = await signInAction(null, fd);

    expect(result.ok).toBe(false);
    expect(mocks.signIn).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("returns service error directly when signIn fails", async () => {
    mocks.signIn.mockResolvedValue({ ok: false, error: "Invalid credentials." });
    const fd = makeFormData({
      email: "ada@example.com",
      password: "wrong",
      callbackURL: "/dashboard",
    });

    const result = await signInAction(null, fd);

    expect(result).toEqual({ ok: false, error: "Invalid credentials." });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects to safe callbackURL on success and neutralizes open redirects", async () => {
    mocks.signIn.mockResolvedValue({ ok: true, data: undefined });

    await expect(
      signInAction(
        null,
        makeFormData({
          email: "ada@example.com",
          password: "secret",
          callbackURL: "/dashboard",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/dashboard");

    await expect(
      signInAction(
        null,
        makeFormData({
          email: "ada@example.com",
          password: "secret",
          callbackURL: "https://evil.com",
        }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT:/");
  });
});
