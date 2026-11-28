import { after } from "next/server";
import { axiom, AXIOM_DATASET } from "@/lib/axiom";
import type { ActionLogEntry } from "@/lib/entities/auth.type";

export async function logAction(entry: ActionLogEntry): Promise<void> {
  const timestamp = new Date().toISOString();
  const status = entry.success ? "ALLOW" : "DENY";

  if (process.env.NODE_ENV !== "production" || !axiom) {
    console.info(
      `[Action Audit] ${timestamp} | ${status} | action=${entry.action} | user=${entry.userId} | role=${entry.role ?? "none"}${
        entry.targetUserId ? ` | target=${entry.targetUserId}` : ""
      }${entry.error ? ` | error=${entry.error}` : ""}`,
    );
  }

  const client = axiom;
  if (!client) return;

  const sendToAxiom = async () => {
    try {
      client.ingest(AXIOM_DATASET, [
        {
          _time: timestamp,
          event: "action_audit",
          status,
          ...entry,
        },
      ]);
      await client.flush();
    } catch (error) {
      console.error(error);
    }
  };

  try {
    // Defer network flush past the HTTP response in Next.js request contexts
    after(sendToAxiom);
  } catch {
    await sendToAxiom();
  }
}
