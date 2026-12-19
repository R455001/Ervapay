/**
 * Money movement rules (docs/backend.md → BE-3b). Shared by the dialogs
 * (instant feedback) and the server actions (the real check), so both say the
 * same thing. Amounts here are dollars; the server converts to cents.
 */

/** Ways to add money. ACH pulls from a linked bank; a wire is sent by the agency to the account details. */
export const FUNDING_METHODS = [
  {
    id: "ach",
    label: "ACH pull from linked bank",
    speed: "1–3 business days",
    arrival: "In 1–3 business days",
    min: 10,
    max: 25_000,
    source: "bank",
  },
  {
    id: "wire",
    label: "Wire transfer",
    speed: "Same day",
    arrival: "Same day, once the wire arrives",
    min: 100,
    max: 250_000,
    source: "wire",
  },
];

export const QUICK_AMOUNTS = [1000, 5000, 10000];

export const WITHDRAW = {
  min: 10,
  max: 100_000,
  arrival: "In 1–2 business days",
  cutoffNotice: "Withdrawals started after 5 PM ET or on a weekend leave the next business day.",
};

/** Dollars (as typed) → integer cents; null when not a positive amount with at most 2 decimals. */
export function toCents(dollars) {
  if (typeof dollars !== "number" || !Number.isFinite(dollars) || dollars <= 0) return null;
  const cents = Math.round(dollars * 100);
  return Math.abs(cents - dollars * 100) < 1e-6 ? cents : null;
}

/** Error text for an amount, or null when it's allowed. `available` (dollars) only for withdrawals. */
export function amountError(dollars, { min, max, label, available } = {}) {
  if (dollars == null || toCents(dollars) == null) return "Enter an amount";
  const money = (v) => `$${v.toLocaleString("en-US")}`;
  if (dollars < min) return `Minimum is ${money(min)}`;
  if (dollars > max) return `${label ?? "This transfer"} allows up to ${money(max)} at a time`;
  if (available != null && dollars > available)
    return `You have $${available.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} available`;
  return null;
}

/** Stripe InboundTransfer / OutboundTransfer status → our transfer status. */
export const TRANSFER_STATUS = {
  processing: "processing",
  succeeded: "completed",
  posted: "completed",
  failed: "failed",
  returned: "returned",
  canceled: "cancelled",
};
