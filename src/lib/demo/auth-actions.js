import { DEMO_PASSWORD } from "@/lib/dev/demo-auth";
import { bumpDemoData, currentRecord, useDemoSession } from "./session";
import { newId, store } from "./store";

/**
 * Demo auth (no auth server on this branch). Called by the mock authClient in
 * lib/auth/client.js — all in the browser. Every demo account uses DEMO_PASSWORD; accounts made on
 * /register use the password typed there. Results: { data } or { error }.
 */

const ERR = (code, status = 401) => ({ error: { code, status } });
/** A user whose password was right and who still owes a 2FA code. */
let waitingForCode = null;
const passwordOf = (u) => u.password ?? DEMO_PASSWORD;

function startSession(userId) {
  useDemoSession.getState().setUserId(userId);
}

export async function demoSignIn({ email, password }) {
  const u = store().users.find((x) => x.email === String(email).trim().toLowerCase());
  if (!u || passwordOf(u) !== password) return ERR("INVALID_EMAIL_OR_PASSWORD");
  if (u.pendingVerification) return ERR("EMAIL_NOT_VERIFIED", 403);
  if (u.twoFactorEnabled) {
    // Password was right; the session starts after the code (/login/two-factor).
    waitingForCode = u.id;
    return { data: { twoFactorRedirect: true } };
  }
  startSession(u.id);
  return { data: { ok: true } };
}

/**
 * A right 2FA code: finishes a sign-in waiting for one, or (signed in, in
 * setup) turns 2FA on.
 */
export async function demoSecondFactor() {
  if (waitingForCode) {
    startSession(waitingForCode);
    waitingForCode = null;
    return { data: { ok: true } };
  }
  return demoSetTwoFactor({ enabled: true });
}

/** Demo sign-out keeps the chosen role (the Role dropdown is the real switch). */
export async function demoSignOut() {
  return { data: { ok: true } };
}

/** /register → a new agency with no verification yet (KYB is next). Same answer for a known email. */
export async function demoRegister({ name, email, business, password }) {
  const s = store();
  const mail = String(email).trim().toLowerCase();
  if (s.users.some((u) => u.email === mail)) return { ok: true };
  const businessId = newId("biz");
  s.businesses[businessId] = {
    id: businessId,
    name: String(business).trim(),
    kind: "agency",
    kyb: null,
    wallet: null,
    banks: [],
    transfers: [],
    cardholders: [],
    cards: [],
    payments: [],
    events: [],
  };
  s.users.push({
    id: newId("u"),
    email: mail,
    name: String(name).trim(),
    title: "Founder",
    kind: "agency",
    role: "admin",
    businessId,
    password,
    pendingVerification: true,
    twoFactorEnabled: false,
  });
  return { ok: true };
}

/** Any 6 digits verify the email in the demo; it also signs the new user in. */
export async function demoVerifyEmail({ email, otp }) {
  if (!/^\d{6}$/.test(String(otp))) return ERR("INVALID_OTP", 400);
  const u = store().users.find((x) => x.email === String(email).trim().toLowerCase());
  if (!u) return ERR("INVALID_OTP", 400);
  u.pendingVerification = false;
  startSession(u.id);
  return { data: { ok: true } };
}

async function me() {
  return currentRecord();
}

export async function demoCheckPassword({ password }) {
  const u = await me();
  if (!u) return ERR("UNAUTHORIZED");
  return passwordOf(u) === password ? { data: { ok: true } } : ERR("INVALID_PASSWORD");
}

export async function demoChangePassword({ currentPassword, newPassword }) {
  const u = await me();
  if (!u) return ERR("UNAUTHORIZED");
  if (passwordOf(u) !== currentPassword) return ERR("INVALID_PASSWORD", 400);
  u.password = newPassword;
  return { data: { ok: true } };
}

export async function demoSetTwoFactor({ enabled }) {
  const u = await me();
  if (!u) return ERR("UNAUTHORIZED");
  u.twoFactorEnabled = Boolean(enabled);
  bumpDemoData();
  return { data: { ok: true } };
}
