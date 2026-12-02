import { describe, expect, it } from "vitest";
import {
  callbackURLSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/entities/auth.type";

describe("callbackURLSchema (open-redirect protection)", () => {
  it("allows safe relative paths", () => {
    expect(callbackURLSchema.parse("/users")).toBe("/users");
    expect(callbackURLSchema.parse("/users?tab=1")).toBe("/users?tab=1");
    expect(callbackURLSchema.parse("  /profile  ")).toBe("/profile");
  });

  it("falls back to '/' for external URLs, protocol-relative URLs, javascript URIs, and non-strings", () => {
    expect(callbackURLSchema.parse("https://evil.com")).toBe("/");
    expect(callbackURLSchema.parse("//evil.com")).toBe("/");
    expect(callbackURLSchema.parse("/\\evil.com")).toBe("/");
    expect(callbackURLSchema.parse("/\t/evil.com")).toBe("/");
    expect(callbackURLSchema.parse("/\n/evil.com")).toBe("/");
    expect(callbackURLSchema.parse("/\r/evil.com")).toBe("/");
    expect(callbackURLSchema.parse("javascript:alert(1)")).toBe("/");
    expect(callbackURLSchema.parse(null)).toBe("/");
    expect(callbackURLSchema.parse(undefined)).toBe("/");
    expect(callbackURLSchema.parse(new File(["x"], "x.txt"))).toBe("/");
  });
});

describe("signInSchema", () => {
  it("accepts valid email and password", () => {
    const parsed = signInSchema.safeParse({
      email: "  user@example.com  ",
      password: "secret",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        email: "user@example.com",
        password: "secret",
      });
    }
  });

  it("rejects invalid emails, empty passwords, and File payloads", () => {
    expect(signInSchema.safeParse({ email: "not-an-email", password: "pw" }).success).toBe(false);
    expect(signInSchema.safeParse({ email: "user@example.com", password: "" }).success).toBe(false);
    expect(
      signInSchema.safeParse({
        email: new File(["x"], "email.txt"),
        password: "pw",
      }).success,
    ).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("accepts valid registration input", () => {
    const parsed = signUpSchema.safeParse({
      name: "  Grace Hopper  ",
      email: "  grace@example.com  ",
      password: "password123",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        name: "Grace Hopper",
        email: "grace@example.com",
        password: "password123",
      });
    }
  });

  it("rejects passwords under 8 characters, blank names, and invalid emails", () => {
    expect(
      signUpSchema.safeParse({
        name: "Grace",
        email: "grace@example.com",
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      signUpSchema.safeParse({
        name: "   ",
        email: "grace@example.com",
        password: "password123",
      }).success,
    ).toBe(false);

    expect(
      signUpSchema.safeParse({
        name: "Grace",
        email: "bad-email",
        password: "password123",
      }).success,
    ).toBe(false);
  });
});
