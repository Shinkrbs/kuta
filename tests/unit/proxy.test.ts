import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { AuthSession } from "@/lib/entities/auth.type";

const mocks = vi.hoisted(() => ({
  getSessionFromHeaders: vi.fn(),
}));

vi.mock("@/lib/domain/services/auth.service", () => ({
  getSessionFromHeaders: mocks.getSessionFromHeaders,
}));

import { proxy } from "@/proxy";

const now = new Date("2026-11-28T00:00:00.000Z");
const activeSession: AuthSession = {
  user: {
    id: "usr_1",
    name: "Ada",
    email: "ada@example.com",
    emailVerified: true,
    image: null,
    createdAt: now,
    updatedAt: now,
  },
  session: {
    id: "ses_1",
    expiresAt: new Date("2026-11-29T00:00:00.000Z"),
    token: "tok_1",
    createdAt: now,
    updatedAt: now,
    ipAddress: null,
    userAgent: null,
    userId: "usr_1",
  },
};

function makeRequest(path: string): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`);
}

describe("proxy() — Layer 1 Route Guard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  it("always allows /api/auth/* requests through without calling session lookup", async () => {
    const res = await proxy(makeRequest("/api/auth/sign-in/email"));

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(mocks.getSessionFromHeaders).not.toHaveBeenCalled();
  });

  it("allows unauthenticated visitors on public landing page '/' and '/docs' without calling session lookup", async () => {
    const homeRes = await proxy(makeRequest("/"));
    const docsRes = await proxy(makeRequest("/docs"));

    expect(homeRes.status).toBe(200);
    expect(homeRes.headers.get("location")).toBeNull();
    expect(docsRes.status).toBe(200);
    expect(docsRes.headers.get("location")).toBeNull();
    expect(mocks.getSessionFromHeaders).not.toHaveBeenCalled();
  });

  it("allows authenticated users on '/' without causing a redirect loop", async () => {
    mocks.getSessionFromHeaders.mockResolvedValue(activeSession);

    const res = await proxy(makeRequest("/"));

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("allows unauthenticated visitors on /auth/sign-in and /auth/sign-up", async () => {
    mocks.getSessionFromHeaders.mockResolvedValue(null);

    const signInRes = await proxy(makeRequest("/auth/sign-in"));
    const signUpRes = await proxy(makeRequest("/auth/sign-up"));

    expect(signInRes.status).toBe(200);
    expect(signInRes.headers.get("location")).toBeNull();
    expect(signUpRes.status).toBe(200);
    expect(signUpRes.headers.get("location")).toBeNull();
  });

  it("redirects unauthenticated visitors on protected routes to /auth/sign-in with callbackURL and query string", async () => {
    mocks.getSessionFromHeaders.mockResolvedValue(null);

    const res = await proxy(makeRequest("/dashboard?page=2&role=admin"));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/auth/sign-in?callbackURL=%2Fdashboard%3Fpage%3D2%26role%3Dadmin",
    );
  });

  it("redirects authenticated users away from /auth/sign-in and /auth/sign-up to '/dashboard'", async () => {
    mocks.getSessionFromHeaders.mockResolvedValue(activeSession);

    const signInRes = await proxy(makeRequest("/auth/sign-in"));
    const signUpRes = await proxy(makeRequest("/auth/sign-up"));

    expect(signInRes.status).toBe(307);
    expect(signInRes.headers.get("location")).toBe("http://localhost:3000/dashboard");
    expect(signUpRes.status).toBe(307);
    expect(signUpRes.headers.get("location")).toBe("http://localhost:3000/dashboard");
  });

  it("treats an expired session as unauthenticated to prevent redirect loops", async () => {
    const expiredSession: AuthSession = {
      ...activeSession,
      session: {
        ...activeSession.session,
        expiresAt: new Date("2020-01-01T00:00:00.000Z"),
      },
    };
    mocks.getSessionFromHeaders.mockResolvedValue(expiredSession);

    const signInRes = await proxy(makeRequest("/auth/sign-in"));
    const dashRes = await proxy(makeRequest("/dashboard"));

    expect(signInRes.status).toBe(200);
    expect(dashRes.status).toBe(307);
    expect(dashRes.headers.get("location")).toBe(
      "http://localhost:3000/auth/sign-in?callbackURL=%2Fdashboard",
    );
  });

  it("allows authenticated users through to protected routes like /dashboard", async () => {
    mocks.getSessionFromHeaders.mockResolvedValue(activeSession);

    const res = await proxy(makeRequest("/dashboard"));

    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });
});
