/**
 * Permission keys + role presets, kept the same as VyrePay's.
 * Used by the nav, pages and buttons, and by the demo actions in src/lib/demo.
 */

export const AGENCY_PERMISSIONS = [
  "va.view", // wallet balance + activity
  "va.fund", // add funds
  "va.withdraw", // send money to a linked bank
  "business.manage", // linked banks, business profile
  "card.view",
  "card.issue",
  "card.edit", // limits, cancel
  "card.freeze",
  "card.unfreeze",
  "card.reveal", // see any card's full number (holders always see their own)
  "clients.view",
  "clients.manage", // invite, allocate, issue cards to clients
  "adplatform.view",
  "credit.view",
  "credit.manage", // credit policy + client limits
  "cashback.view",
  "cashback.redeem",
  "billing.view",
  "users.view",
  "users.manage", // invite, change roles
  "branding.edit",
  "permissions.manage",
];

export const CLIENT_PERMISSIONS = [
  "client.wallet.view",
  "client.cards.use",
  "client.ads.manage",
  "client.credit.view",
  "client.billing.view",
  "client.team.manage",
];

/**
 * Role presets, the same as VyrePay's DEFAULT_PRESETS (backend utils/permissions.js):
 *   admin       everything
 *   sub_admin   everything except withdraw, issue/edit cards and the Permissions screen
 *   finance     view the wallet, view/freeze/reveal cards, view cashback
 *               (VyrePay also gives invoices and QuickBooks, not in this app yet)
 *   ad_manager  view the wallet, view/freeze/reveal cards, ad platforms, view cashback
 * Neither finance nor ad_manager can add funds, withdraw, unfreeze or issue cards.
 */
const NOT_FOR_SUB_ADMIN = ["va.withdraw", "card.issue", "card.edit", "permissions.manage"];
const PRESETS = {
  admin: AGENCY_PERMISSIONS,
  sub_admin: AGENCY_PERMISSIONS.filter((key) => !NOT_FOR_SUB_ADMIN.includes(key)),
  finance: ["va.view", "card.view", "card.freeze", "card.reveal", "cashback.view"],
  ad_manager: ["va.view", "card.view", "card.freeze", "card.reveal", "adplatform.view", "cashback.view"],
  client_admin: CLIENT_PERMISSIONS,
  client_member: ["client.wallet.view", "client.cards.use", "client.ads.manage", "client.credit.view"],
};

export const AGENCY_ROLE_IDS = ["admin", "sub_admin", "finance", "ad_manager"];
export const CLIENT_ROLE_IDS = ["client_admin", "client_member"];
export const STAFF_ROLE_IDS = ["super_admin", "ops", "compliance", "support"];

/** Only an agency has clients (and gives them credit). A normal business never gets these. */
export const AGENCY_ONLY_PERMISSIONS = ["clients.view", "clients.manage", "credit.view", "credit.manage"];

/** Role preset + extra grants − revoked. Unknown role → nothing. accountType "business" drops agency-only keys. */
export function permissionsFor({ role, accountType, permissions = [], revoked = [] }) {
  const set = new Set([...(PRESETS[role] ?? []), ...permissions]);
  for (const key of revoked) set.delete(key);
  if (accountType === "business") for (const key of AGENCY_ONLY_PERMISSIONS) set.delete(key);
  return [...set];
}

/** True when the signed-in user (shape from getCurrentUser) has this permission. */
export const can = (user, key) => Boolean(user?.permissions?.includes(key));
