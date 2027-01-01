/** Plain language and sort order for reconciliation flags on the Reconcile screen. */

import type { Flag } from "../api/types";

export const FLAG_ORDER: Flag["kind"][] = ["amount_mismatch", "missing_payment", "unrecorded_payment", "duplicate_transaction"];

export const FLAG_COPY: Record<Flag["kind"], { title: string; why: string; copy: "off" | "none" | "stranger" | null }> = {
  amount_mismatch: { title: "Paid a different amount", why: "The customer paid a different amount from the sale.", copy: "off" },
  missing_payment: {
    title: "No payment yet",
    why: "Recorded as MoMo, but the money isn't on the statement. Check with the customer.",
    copy: "none",
  },
  unrecorded_payment: { title: "Money with no sale", why: "Money came in that no sale explains. Was a sale missed?", copy: "stranger" },
  duplicate_transaction: { title: "Same line twice", why: "The statement lists this transaction twice. It was counted once.", copy: null },
};

/** Show the flags the owner should look at first: wrong amount, then missing money. */
export function sortFlags(flags: Flag[]): Flag[] {
  return [...flags].sort((a, b) => FLAG_ORDER.indexOf(a.kind) - FLAG_ORDER.indexOf(b.kind));
}

/** Headline under the Reconcile title, from the signed difference in pesewas. */
export function differenceHeadline(diff: number, format: (pesewas: number) => string): string {
  if (diff === 0) return "Every cedi is accounted for.";
  if (diff < 0) return `GHS ${format(-diff)} less came in than you sold by MoMo.`;
  return `GHS ${format(diff)} more came in than you sold by MoMo.`;
}
