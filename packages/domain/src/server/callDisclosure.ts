import { eq } from "drizzle-orm";

import { businesses, enqueueOutbox, type DatabaseTransaction } from "@lobbystack/db";
import { CALL_DISCLOSURE_MAX_LENGTH } from "@lobbystack/shared";

export type CallDisclosurePatch = { enabled?: boolean; text?: string | null };

/** Saves the business's spoken call disclosure and refreshes the snapshot calls read. */
export async function saveCallDisclosureInTransaction(tx: DatabaseTransaction, input: { businessId: string } & CallDisclosurePatch): Promise<void> {
  const text = input.text === undefined ? undefined : input.text === null ? null : input.text.trim() || null;
  if (text && text.length > CALL_DISCLOSURE_MAX_LENGTH) throw Object.assign(new Error("callDisclosureText is invalid."), { status: 400 });
  const values = {
    ...(input.enabled !== undefined ? { callDisclosureEnabled: input.enabled } : {}),
    ...(text !== undefined ? { callDisclosureText: text } : {}),
    updatedAt: new Date(),
  };
  const [saved] = await tx.update(businesses).set(values).where(eq(businesses.id, input.businessId)).returning({ id: businesses.id });
  if (!saved) throw Object.assign(new Error("Business not found."), { status: 404 });
  await enqueueOutbox(tx, {
    topic: "snapshot.refresh",
    businessId: input.businessId,
    aggregateType: "business",
    aggregateId: input.businessId,
    dedupeKey: `business:${input.businessId}:snapshot:call-disclosure:${Date.now()}`,
    payload: { businessId: input.businessId, reason: "call_disclosure" },
  });
}
