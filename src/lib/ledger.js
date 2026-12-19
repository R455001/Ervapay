/**
 * Ledger rules (docs/backend.md → BE-3). Pure — shared by the wallet service,
 * the DB schema, dev scripts and tests.
 *
 * Every Stripe Treasury TransactionEntry has a balance_impact in cents on the
 * three wallet buckets. We book it double-entry: one line per wallet bucket it
 * moves, plus an `external` line for the other side (the outside world), so
 * the lines of an entry always sum to zero.
 */

export const LEDGER_BUCKETS = ["cash", "inbound_pending", "outbound_pending", "external"];

/** Stripe TransactionEntry → ledger lines [{ bucket, amount }] (cents, signed, never 0). */
export function linesFromEntry(entry) {
  const impact = entry.balance_impact ?? {};
  const lines = ["cash", "inbound_pending", "outbound_pending"]
    .map((bucket) => ({ bucket, amount: impact[bucket] ?? 0 }))
    .filter((l) => l.amount !== 0);
  const net = lines.reduce((sum, l) => sum + l.amount, 0);
  if (net !== 0) lines.push({ bucket: "external", amount: -net });
  return lines;
}

/** Stripe Transaction status → the activity badge. */
export const ACTIVITY_STATUS = { open: "pending", posted: "cleared", void: "cancelled" };

/** What the activity list calls each Stripe flow. */
const FLOW_TEXT = {
  received_credit: "Deposit",
  received_debit: "Bank debit",
  inbound_transfer: "Added from bank",
  outbound_transfer: "Withdrawal",
  outbound_payment: "Payment sent",
  credit_reversal: "Deposit returned",
  debit_reversal: "Debit returned",
  issuing_authorization: "Card spend",
  other: "Adjustment",
};

/** Stripe Transaction → one row for the wallet activity list (amount in dollars). */
export function activityFromTransaction(tx) {
  const amount = tx.amount / 100;
  return {
    id: tx.id,
    kind: amount >= 0 ? "inflow" : "outflow",
    title: FLOW_TEXT[tx.flowType] ?? FLOW_TEXT.other,
    detail: tx.description,
    at: tx.stripeCreatedAt,
    amount,
    status: ACTIVITY_STATUS[tx.status] ?? tx.status,
  };
}
