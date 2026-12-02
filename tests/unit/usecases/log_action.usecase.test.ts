import { describe, expect, it, vi } from "vitest";
import { USER_ACTION, USER_ROLE } from "@/lib/entities/user.type";

const axiomMocks = vi.hoisted(() => ({
  ingest: vi.fn(),
  flush: vi.fn(),
}));

describe("logAction()", () => {
  it("ingests ALLOW event and awaits flush when Axiom is configured", async () => {
    vi.resetModules();
    axiomMocks.flush.mockResolvedValue(undefined);
    vi.doMock("@/lib/axiom", () => ({
      axiom: { ingest: axiomMocks.ingest, flush: axiomMocks.flush },
      AXIOM_DATASET: "action-audit",
    }));

    const { logAction } = await import("@/lib/domain/usecases/auth/log_action.usecase");

    await logAction({
      userId: "usr_1",
      action: USER_ACTION.READ_SELF,
      role: USER_ROLE.USER,
      success: true,
    });

    expect(axiomMocks.ingest).toHaveBeenCalledWith("action-audit", [
      expect.objectContaining({
        event: "action_audit",
        status: "ALLOW",
        userId: "usr_1",
        action: USER_ACTION.READ_SELF,
        role: USER_ROLE.USER,
        success: true,
      }),
    ]);
    expect(axiomMocks.flush).toHaveBeenCalledTimes(1);
  });

  it("ingests DENY event with error and targetUserId", async () => {
    vi.resetModules();
    axiomMocks.flush.mockResolvedValue(undefined);
    vi.doMock("@/lib/axiom", () => ({
      axiom: { ingest: axiomMocks.ingest, flush: axiomMocks.flush },
      AXIOM_DATASET: "action-audit",
    }));

    const { logAction } = await import("@/lib/domain/usecases/auth/log_action.usecase");

    await logAction({
      userId: "usr_admin",
      targetUserId: "usr_2",
      action: USER_ACTION.DELETE_ALL,
      role: USER_ROLE.ADMIN,
      success: false,
      error: "User not found.",
    });

    expect(axiomMocks.ingest).toHaveBeenCalledWith("action-audit", [
      expect.objectContaining({
        status: "DENY",
        userId: "usr_admin",
        targetUserId: "usr_2",
        error: "User not found.",
      }),
    ]);
    expect(axiomMocks.flush).toHaveBeenCalledTimes(1);
  });

  it("falls back to console.info without throwing when Axiom is null", async () => {
    vi.resetModules();
    vi.doMock("@/lib/axiom", () => ({
      axiom: null,
      AXIOM_DATASET: "action-audit",
    }));

    const { logAction } = await import("@/lib/domain/usecases/auth/log_action.usecase");

    await expect(
      logAction({
        userId: "usr_1",
        action: USER_ACTION.READ_SELF,
        role: USER_ROLE.USER,
        success: true,
      }),
    ).resolves.toBeUndefined();

    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining("[Action Audit]"),
    );
    expect(axiomMocks.ingest).not.toHaveBeenCalled();
  });

  it("catches Axiom flush errors and logs them without crashing callers", async () => {
    vi.resetModules();
    axiomMocks.flush.mockRejectedValue(new Error("Axiom unavailable"));
    vi.doMock("@/lib/axiom", () => ({
      axiom: { ingest: axiomMocks.ingest, flush: axiomMocks.flush },
      AXIOM_DATASET: "action-audit",
    }));

    const { logAction } = await import("@/lib/domain/usecases/auth/log_action.usecase");

    await expect(
      logAction({
        userId: "usr_1",
        action: USER_ACTION.READ_SELF,
        success: true,
      }),
    ).resolves.toBeUndefined();

    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("[Action Audit]"),
      expect.any(Error),
    );
  });
});
