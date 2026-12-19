import { roleLabel } from "@/lib/auth/roles";
import { DECLINE_REASONS, PERIODS, categoriesError, limitError, periodStart, resetsIn } from "@/lib/cards";
import { newId, store } from "./store";

/**
 * Demo cards — same shapes and rules as the real cards service (which ran on
 * Stripe Issuing). Revealed card numbers are made-up demo digits.
 */

export class CardError extends Error {}

const CARD_COLORS = ["blue", "teal", "violet", "coral", "graphite", "ocean"];
const biz = (businessId) => store().businesses[businessId];
const userName = (id) => store().users.find((u) => u.id === id)?.name ?? "BizzMoney";
const money = (dollars) => `$${dollars.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const periodText = (period) => PERIODS.find((p) => p.value === period)?.text ?? "";

function logEvent(b, cardId, text, actorId) {
  b.events.unshift({ id: newId("ev"), cardId, text, by: actorId ? userName(actorId) : "BizzMoney", at: new Date() });
}

/** Cents spent on a card in its current limit period (pending + cleared). */
function spentCents(b, card) {
  const start = periodStart(card.period);
  return b.payments
    .filter((p) => p.cardId === card.id && p.status !== "declined" && (!start || p.at >= start))
    .reduce((s, p) => s + p.amount, 0);
}

function toUiCard(b, c) {
  return {
    id: c.id,
    nickname: c.nickname,
    holderId: c.holderId,
    holderName: userName(c.holderId),
    last4: c.last4 ?? "••••",
    exp: c.exp ?? "—",
    color: c.color,
    status: c.status,
    spent: spentCents(b, c) / 100,
    limit: c.limit / 100,
    period: c.period,
    categories: c.categories,
    issued: c.issuedAt.toISOString(),
    resetsIn: resetsIn(c.period),
    stripe: c.status !== "pending",
  };
}

/* ------------------------------------------------------------------ reads */

export async function issuingReady(businessId) {
  return Boolean(biz(businessId)?.wallet);
}

/** Active team members who can hold a card: { id, name, team, isCardholder }. */
export async function listTeam(businessId) {
  const b = biz(businessId);
  return store()
    .users.filter((u) => u.businessId === businessId && (u.kind === "agency" || u.kind === "business"))
    .sort((x, y) => x.name.localeCompare(y.name))
    .map((u) => ({
      id: u.id,
      name: u.name,
      team: u.title || roleLabel(u.role),
      isCardholder: b.cardholders.includes(u.id),
    }));
}

export async function listCards(businessId, { holderId } = {}) {
  const b = biz(businessId);
  if (!b?.cards) return [];
  return b.cards
    .filter((c) => !holderId || c.holderId === holderId)
    .sort((x, y) => y.issuedAt - x.issuedAt)
    .map((c) => toUiCard(b, c));
}

const getCard = (businessId, cardId) => biz(businessId)?.cards?.find((c) => c.id === cardId) ?? null;

/** Payments on one card (drawer → Transactions) and what happened to it (→ History). */
export async function cardDetails(businessId, cardId) {
  const b = biz(businessId);
  const card = getCard(businessId, cardId);
  if (!card) return null;
  return {
    payments: b.payments
      .filter((p) => p.cardId === card.id)
      .sort((x, y) => y.at - x.at)
      .map((p) => ({
        id: p.id,
        merchant: p.merchant,
        category: p.category,
        at: p.at.toISOString(),
        amount: -(p.amount / 100),
        status: p.status,
        reason: p.status === "declined" ? (DECLINE_REASONS[p.declineReason] ?? "Declined by the card network") : null,
      })),
    history: b.events
      .filter((e) => e.cardId === card.id)
      .sort((x, y) => y.at - x.at)
      .map((e) => ({ id: e.id, text: e.text, by: e.by, at: e.at.toISOString() })),
  };
}

/** Cards waiting for this member to accept the cardholder terms. */
export async function pendingCardsFor(user) {
  return (biz(user.businessId)?.cards ?? [])
    .filter((c) => c.holderId === user.id && c.status === "pending")
    .map((c) => ({ id: c.id, nickname: c.nickname }));
}

/* ------------------------------------------------------------------ issue */

/** A pending card goes live: a demo last4 + expiry (Stripe test card range). */
function activate(b, card) {
  card.status = "active";
  card.last4 = String(Math.floor(1000 + Math.random() * 9000));
  const exp = new Date();
  card.exp = `${String(exp.getMonth() + 1).padStart(2, "0")}/${String(exp.getFullYear() + 3).slice(-2)}`;
}

function validateCardInput({ nickname, color, limit, period, categories }) {
  const name = typeof nickname === "string" ? nickname.trim() : "";
  if (name.length < 2) throw new CardError("Give the card a name");
  if (name.length > 40) throw new CardError("Keep the card name under 40 characters");
  if (!CARD_COLORS.includes(color)) throw new CardError("Pick a card color");
  if (!PERIODS.some((p) => p.value === period)) throw new CardError("Pick a limit period");
  const err = limitError(limit) ?? categoriesError(categories);
  if (err) throw new CardError(err);
  return { nickname: name };
}

export async function issueCard(user, input) {
  const { nickname } = validateCardInput(input);
  const b = biz(user.businessId);
  if (!b?.wallet) throw new CardError("Cards open with your wallet, once your business is verified.");
  const holder = (await listTeam(user.businessId)).find((m) => m.id === input.holderId);
  if (!holder) throw new CardError("Pick someone on your team");

  if (!holder.isCardholder && holder.id === user.id && input.acceptTerms === true) b.cardholders.push(user.id);
  const isCardholder = b.cardholders.includes(holder.id);

  const card = {
    id: newId("c"),
    nickname,
    holderId: holder.id,
    last4: null,
    exp: null,
    color: input.color,
    status: "pending",
    limit: Math.round(input.limit * 100),
    period: input.period,
    categories: input.categories,
    issuedAt: new Date(),
  };
  b.cards.push(card);
  logEvent(b, card.id, "Card issued", user.id);
  logEvent(
    b,
    card.id,
    `Limit ${money(input.limit)} ${periodText(card.period)} · ${card.categories.join(", ")}`,
    user.id,
  );
  if (!isCardholder) {
    logEvent(b, card.id, `Waiting for ${holder.name} to accept the cardholder terms`, null);
    return { card, live: false, holderName: holder.name };
  }
  activate(b, card);
  return { card, live: true, holderName: holder.name };
}

/** The signed-in member accepts the cardholder terms → their pending cards go live. */
export async function acceptCardholderTerms(user) {
  const b = biz(user.businessId);
  if (!b?.wallet) throw new CardError("Cards open with your wallet, once your business is verified.");
  if (!b.cardholders.includes(user.id)) b.cardholders.push(user.id);
  let activated = 0;
  for (const card of b.cards.filter((c) => c.holderId === user.id && c.status === "pending")) {
    activate(b, card);
    logEvent(b, card.id, "Cardholder accepted the terms — card is live", user.id);
    activated += 1;
  }
  return { activated };
}

/* ----------------------------------------------------------------- manage */

export async function setCardStatus(user, cardId, next) {
  if (!["active", "frozen", "cancelled"].includes(next)) throw new CardError("Unknown card status");
  const card = getCard(user.businessId, cardId);
  if (!card) throw new CardError("That card doesn't exist.");
  if (card.status === "cancelled") throw new CardError("This card is cancelled.");
  if (card.status === next) return card;
  if (card.status === "pending" && next !== "cancelled")
    throw new CardError("This card is waiting for its cardholder to accept the terms.");
  card.status = next;
  logEvent(
    biz(user.businessId),
    card.id,
    next === "frozen" ? "Card frozen" : next === "cancelled" ? "Card cancelled" : "Card unfrozen",
    user.id,
  );
  return card;
}

export async function updateCardLimits(user, cardId, { limit, period, categories }) {
  const b = biz(user.businessId);
  const card = getCard(user.businessId, cardId);
  if (!card) throw new CardError("That card doesn't exist.");
  if (card.status === "cancelled") throw new CardError("This card is cancelled.");
  if (!PERIODS.some((p) => p.value === period)) throw new CardError("Pick a limit period");
  const spentNow = period === card.period ? spentCents(b, card) / 100 : 0;
  const err = limitError(limit, { spent: spentNow }) ?? categoriesError(categories);
  if (err) throw new CardError(err);
  card.limit = Math.round(limit * 100);
  card.period = period;
  card.categories = categories;
  logEvent(b, card.id, `Limit set to ${money(limit)} ${periodText(period)} · ${categories.join(", ")}`, user.id);
  return card;
}

/** Full number for the reveal panel: the holder, or anyone with card.reveal. Demo digits, not a real card. */
export async function cardReveal(user, cardId) {
  const card = getCard(user.businessId, cardId);
  if (!card || card.status === "pending") throw new CardError("This card has no details to show yet.");
  if (card.status === "cancelled") throw new CardError("This card is cancelled.");
  if (card.holderId !== user.id && !user.permissions.includes("card.reveal"))
    throw new CardError("Only the cardholder or someone allowed to reveal cards can see the card number.");
  logEvent(biz(user.businessId), card.id, "Card number viewed", user.id);
  return { number: `4000 0566 5566 ${card.last4}`, exp: card.exp, cvc: "123" };
}
