/**
 * Card rules (docs/backend.md → BE-3c). Shared by the dialogs (instant
 * feedback) and the server (the real check), so both say the same thing.
 * Amounts here are dollars; Stripe gets cents.
 */

/** What the agency picks → Stripe Issuing merchant categories. "Any" = no restriction. */
export const CATEGORY_CODES = {
  Advertising: ["advertising_services"],
  Software: [
    "computer_software_stores",
    "computers_peripherals_and_software",
    "digital_goods_applications",
    "computer_programming",
  ],
  Travel: [
    "airlines_air_carriers",
    "hotels_motels_and_resorts",
    "car_rental_agencies",
    "travel_agencies_tour_operators",
  ],
  Hosting: ["computer_network_services", "information_retrieval_services"],
  Any: [],
};

export const CATEGORIES = Object.keys(CATEGORY_CODES);

/** Our period → Stripe spending limit interval. Stripe resets daily / monthly at 00:00 UTC. */
export const PERIODS = [
  { value: "day", label: "Per day", interval: "daily", text: "a day" },
  { value: "month", label: "Per month", interval: "monthly", text: "a month" },
  { value: "lifetime", label: "Lifetime", interval: "all_time", text: "in total" },
];

export const CARD_LIMIT = { min: 50, max: 100_000 };

/** Error text for a spend limit (dollars), or null. `spent` = already spent this period. */
export function limitError(limit, { spent = 0 } = {}) {
  if (limit == null || !Number.isFinite(limit) || limit <= 0) return "Enter a limit";
  if (limit < CARD_LIMIT.min) return `Minimum limit is $${CARD_LIMIT.min}`;
  if (limit > CARD_LIMIT.max) return `Maximum limit is $${CARD_LIMIT.max.toLocaleString("en-US")}`;
  if (spent > limit)
    return `Already $${spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} spent this period — set at least that`;
  return null;
}

/** "Any" can't be combined with other categories; at least one is needed. */
export function categoriesError(categories) {
  if (!Array.isArray(categories) || categories.length === 0) return "Pick at least one category";
  if (categories.some((c) => !CATEGORIES.includes(c))) return "Unknown category";
  if (categories.includes("Any") && categories.length > 1) return "“Any” can't be combined with other categories";
  return null;
}

/** Stripe spending_controls for our limit + categories. */
export function spendingControls({ limit, period, categories }) {
  const interval = PERIODS.find((p) => p.value === period)?.interval ?? "monthly";
  const allowed = [...new Set(categories.flatMap((c) => CATEGORY_CODES[c] ?? []))];
  return {
    spending_limits: [{ amount: Math.round(limit * 100), interval }],
    // An empty list would clear it in Stripe: "Any" sends "" (= no restriction).
    allowed_categories: allowed.length ? allowed : "",
  };
}

/** Start of the current limit period (UTC, like Stripe). null for lifetime. */
export function periodStart(period, now = new Date()) {
  if (period === "day") return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (period === "month") return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return null;
}

/** "3 days" / "5 hours" until the limit resets; null for lifetime. */
export function resetsIn(period, now = new Date()) {
  const start = periodStart(period, now);
  if (!start) return null;
  const next =
    period === "day"
      ? new Date(start.getTime() + 864e5)
      : new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const hours = Math.ceil((next - now) / 36e5);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.ceil(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/**
 * Card status: ours ← Stripe's. `pending` = waiting for the cardholder to
 * accept Stripe's cardholder terms (no Stripe card yet).
 */
export const CARD_STATUS_FROM_STRIPE = { active: "active", inactive: "frozen", canceled: "cancelled" };

/** Why Stripe declined a card payment, in plain words (request_history[].reason). */
export const DECLINE_REASONS = {
  spending_controls: "Over the card's limit or not an allowed category",
  authorization_controls: "Over the card's limit or not an allowed category",
  card_inactive: "The card is frozen",
  card_canceled: "The card is cancelled",
  insufficient_funds: "Not enough money in the wallet",
  account_disabled: "The account is restricted",
  cardholder_inactive: "The cardholder can't use cards right now",
  cardholder_verification_required: "The cardholder isn't verified yet",
  webhook_declined: "Declined by the approval check",
  webhook_timeout: "The approval check didn't answer in time",
  suspected_fraud: "Flagged as possible fraud",
  verification_failed: "Card details (CVC or expiry) didn't match",
};
