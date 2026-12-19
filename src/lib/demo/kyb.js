import { store } from "./store";
import { openWallet } from "./wallet";

/**
 * Demo business verification. Submitting the form puts the business "in review";
 * REVIEW_TIME later the next read marks it verified and opens the wallet
 * (the real app waits for Stripe's checks).
 */

const REVIEW_TIME = 20_000;

export async function getKyb(businessId) {
  const b = store().businesses[businessId];
  const kyb = b?.kyb;
  if (!kyb) return null;
  if (kyb.status === "in_review" && Date.now() - kyb.submittedAt > REVIEW_TIME) {
    kyb.status = "verified";
    kyb.verifiedAt = new Date();
    openWallet(businessId);
  }
  return { ...kyb, dueFields: kyb.dueFields ?? [] };
}

/** Answers saved as the agency goes (status stays in_progress until submitted). */
export async function saveKyb(businessId, answers, { submit = false } = {}) {
  const b = store().businesses[businessId];
  if (!b) return null;
  b.kyb ??= { status: "in_progress", answers: {}, dueFields: [] };
  b.kyb.answers = { ...b.kyb.answers, ...answers };
  if (submit) {
    b.kyb.status = "in_review";
    b.kyb.submittedAt = new Date();
  }
  return getKyb(businessId);
}
