/** Flag order and the difference headline on the Reconcile screen. */

import { describe, expect, it } from "vitest";
import type { Flag } from "../api/types";
import { amount } from "./money";
import { differenceHeadline, sortFlags } from "./reconcileView";

const flag = (kind: Flag["kind"]): Flag => ({
  kind,
  message: kind,
  sale_id: null,
  transaction_id: null,
  expected_pesewas: null,
  received_pesewas: null,
});

describe("sortFlags", () => {
  it("puts a wrong amount ahead of a missing payment", () => {
    const sorted = sortFlags([flag("duplicate_transaction"), flag("missing_payment"), flag("amount_mismatch")]);
    expect(sorted.map((f) => f.kind)).toEqual(["amount_mismatch", "missing_payment", "duplicate_transaction"]);
  });
});

describe("differenceHeadline", () => {
  it("says when the statement is short, over, or exact", () => {
    expect(differenceHeadline(0, amount)).toBe("Every cedi is accounted for.");
    expect(differenceHeadline(-2500, amount)).toBe("GHS 25.00 less came in than you sold by MoMo.");
    expect(differenceHeadline(1000, amount)).toBe("GHS 10.00 more came in than you sold by MoMo.");
  });
});
