import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  signOut: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));
vi.mock("@/lib/domain/services/auth.service", () => ({
  signOut: mocks.signOut,
}));

import { signOutAction } from "@/lib/domain/actions/auth/sign_out.action";

describe("signOutAction()", () => {
  it("calls signOut() and redirects to /sign-in", async () => {
    mocks.signOut.mockResolvedValue({ ok: true, data: undefined });

    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/auth/sign-in");
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
  });
});
