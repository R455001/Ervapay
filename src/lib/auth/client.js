import {
  demoChangePassword,
  demoCheckPassword,
  demoSecondFactor,
  demoSetTwoFactor,
  demoSignIn,
  demoSignOut,
  demoVerifyEmail,
} from "@/lib/demo/auth-actions";

/**
 * Browser-side auth — demo version (this branch has no auth server). Same shape
 * as the Better Auth client the forms were written for: each call resolves to
 * { data } or { error: { code, status } }.
 *
 * Demo rules: every seeded account uses DEMO_PASSWORD; any 6-digit code works
 * for email verification and 2FA; password-reset emails aren't sent.
 */

const ok = (data = { ok: true }) => ({ data, error: null });
const DEMO_BACKUP_CODES = [
  "7KQ2-M9XA",
  "PL4D-83RT",
  "W2NE-6JHC",
  "Z8UB-Q5LM",
  "C3YF-T7KD",
  "R6HV-N2PW",
  "H4TS-9QBE",
  "M2XC-K7FN",
  "D9LW-3PZR",
  "B5GJ-Y8UV",
];
const sixDigits = (code) => /^\d{6}$/.test(String(code ?? "").trim());

export const signIn = { email: (input) => demoSignIn(input) };
export const signOut = () => demoSignOut();

export const emailOtp = {
  verifyEmail: (input) => demoVerifyEmail(input),
  sendVerificationOtp: async () => ok(),
};

export const twoFactor = {
  async enable({ password }) {
    const res = await demoCheckPassword({ password });
    if (res.error) return res;
    return ok({
      totpURI: "otpauth://totp/BizzMoney:demo?secret=JBSWY3DPEHPK3PXP&issuer=BizzMoney",
      backupCodes: DEMO_BACKUP_CODES,
    });
  },
  async verifyTotp({ code }) {
    if (!sixDigits(code)) return { data: null, error: { code: "INVALID_CODE", status: 400 } };
    return demoSecondFactor();
  },
  verifyBackupCode: async ({ code }) =>
    DEMO_BACKUP_CODES.includes(String(code).trim().toUpperCase())
      ? demoSecondFactor()
      : { data: null, error: { code: "INVALID_BACKUP_CODE", status: 400 } },
  async generateBackupCodes({ password }) {
    const res = await demoCheckPassword({ password });
    return res.error ? res : ok({ backupCodes: DEMO_BACKUP_CODES });
  },
  async disable({ password }) {
    const res = await demoCheckPassword({ password });
    if (res.error) return res;
    return demoSetTwoFactor({ enabled: false });
  },
};

export const authClient = {
  signIn,
  signOut,
  emailOtp,
  twoFactor,
  changePassword: (input) => demoChangePassword(input),
  requestPasswordReset: async () => ok(),
  resetPassword: async () => ok(),
};

/** Only same-site paths are allowed as ?next= targets (no open redirects). */
export function safeNext(next) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}
