import { bumpDemoData, getCurrentUser } from "@/lib/demo/session";
import {
  CardError,
  acceptCardholderTerms,
  cardDetails,
  cardReveal,
  issueCard,
  setCardStatus,
  updateCardLimits,
} from "@/lib/demo/cards";
import { isWorkspaceUser } from "@/lib/auth/nav";

/**
 * Cards (demo data — src/mock/cards.js). Each action checks its own permission;
 * the service checks every card rule again. Results: { ok… } or { error }.
 */

async function run(permission, fn) {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  if (!isWorkspaceUser(user) || (permission && !user.permissions.includes(permission)))
    return { error: "You don't have permission to do this." };
  try {
    return await fn(user);
  } catch (e) {
    if (e instanceof CardError) return { error: e.message };
    console.error("card action failed", e);
    return { error: "Something went wrong. Try again in a minute." };
  }
}

export async function issueCardAction(input) {
  return run("card.issue", async (user) => {
    const res = await issueCard(user, input ?? {});
    bumpDemoData();
    return { ok: true, live: res.live, last4: res.card.last4 ?? null, holderName: res.holderName };
  });
}

/** The signed-in member accepts the cardholder terms (their own cards only). */
export async function acceptCardTermsAction() {
  return run(null, async (user) => {
    const res = await acceptCardholderTerms(user);
    bumpDemoData();
    return { ok: true, activated: res.activated };
  });
}

// Freeze, unfreeze and cancel each need their own permission (as in VyrePay).
const STATUS_PERMISSION = { frozen: "card.freeze", active: "card.unfreeze", cancelled: "card.edit" };

export async function setCardStatusAction(cardId, status) {
  return run(STATUS_PERMISSION[status] ?? "card.edit", async (user) => {
    const card = await setCardStatus(user, cardId, status);
    bumpDemoData();
    return { ok: true, status: card.status };
  });
}

export async function updateCardLimitsAction(cardId, limits) {
  return run("card.edit", async (user) => {
    await updateCardLimits(user, cardId, limits ?? {});
    bumpDemoData();
    return { ok: true };
  });
}

export async function cardDetailsAction(cardId) {
  return run("card.view", async (user) => (await cardDetails(user.businessId, cardId)) ?? { error: "Card not found." });
}

/** Full number, expiry and CVC for the reveal panel (demo digits). */
export async function cardRevealAction(cardId) {
  return run("card.view", (user) => cardReveal(user, cardId));
}
