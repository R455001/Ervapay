import {
  IconBank,
  IconCard,
  IconServer,
  IconSettings,
  IconShieldCheck,
  IconDocument,
  IconDashboard,
  IconGift,
  IconMegaphone,
  IconStore,
  IconTransactions,
  IconUsers,
  IconWallet,
} from "@/components/icons";

/**
 * Signed-in app navigation — the single source for the sidebar, the top bar
 * title/breadcrumb and (Phase 2) route guards.
 *
 * Item fields:
 *   id           unique key
 *   label        text shown in the sidebar and as the page title
 *   href         route (leaf items only)
 *   icon         icon component (top-level items only)
 *   children     sub-items → the item becomes a collapsible group
 *   roles        roles that may see it (omit = every role)
 *   permission   permission key needed (omit = none)
 *   accountTypes "agency" / "business" that see it (omit = both)
 */
export const NAV_ITEMS = [
  { id: "home", label: "Home", href: "/dashboard", icon: IconDashboard },
  {
    id: "wallet",
    label: "Wallet",
    icon: IconWallet,
    permission: "va.view",
    children: [
      { id: "wallet-balance", label: "Balance", href: "/wallet" },
      { id: "wallet-funding", label: "Funding", href: "/wallet/funding", permission: "va.fund" },
      { id: "wallet-banks", label: "Banks", href: "/wallet/banks", permission: "business.manage" },
    ],
  },
  { id: "cards", label: "Cards", href: "/cards", icon: IconCard, permission: "card.view" },
  { id: "transactions", label: "Transactions", href: "/transactions", icon: IconTransactions },
  {
    id: "clients",
    label: "Clients",
    href: "/clients",
    icon: IconStore,
    permission: "clients.view",
    accountTypes: ["agency"],
  },
  {
    // Today's Ads pages are the agency's read-only view across clients. A business's own
    // Ads (campaign health, ad accounts) comes with the VyrePay redesign.
    id: "ads",
    label: "Ads",
    icon: IconMegaphone,
    permission: "adplatform.view",
    accountTypes: ["agency"],
    children: [
      { id: "ads-overview", label: "Overview", href: "/ads" },
      { id: "ads-campaigns", label: "Campaigns", href: "/ads/campaigns" },
      { id: "ads-reports", label: "Reports", href: "/ads/reports" },
    ],
  },
  {
    id: "credit",
    label: "Credit",
    href: "/credit",
    icon: IconBank,
    permission: "credit.view",
    accountTypes: ["agency"],
  },
  {
    id: "rewards",
    label: "Rewards",
    icon: IconGift,
    permission: "cashback.view",
    children: [
      { id: "rewards-cashback", label: "Cashback", href: "/rewards/cashback" },
      { id: "rewards-refer", label: "Refer & Earn", href: "/rewards/refer" },
    ],
  },
  {
    id: "team",
    label: "Team & Access",
    href: "/team",
    icon: IconUsers,
    roles: ["admin", "sub_admin"],
    permission: "users.view",
  },
];

/**
 * Client app navigation (REBUILD_PLAN §0.1) — what a client's own team sees,
 * under /client, with the agency's logo and colors.
 */
export const CLIENT_NAV_ITEMS = [
  { id: "c-home", label: "Home", href: "/client", icon: IconDashboard },
  { id: "c-wallet", label: "Wallet", href: "/client/wallet", icon: IconWallet },
  { id: "c-cards", label: "Cards", href: "/client/cards", icon: IconCard },
  {
    id: "c-ads",
    label: "Ads",
    icon: IconMegaphone,
    children: [
      { id: "c-ads-campaigns", label: "Campaigns", href: "/client/ads/campaigns" },
      { id: "c-ads-accounts", label: "Ad accounts", href: "/client/ads/accounts" },
      { id: "c-ads-creatives", label: "Creatives", href: "/client/ads/creatives" },
      { id: "c-ads-rules", label: "Rules", href: "/client/ads/rules" },
      { id: "c-ads-reports", label: "Reports", href: "/client/ads/reports" },
    ],
  },
  { id: "c-credit", label: "Credit", href: "/client/credit", icon: IconBank },
  { id: "c-billing", label: "Billing", href: "/client/billing", icon: IconDocument },
  { id: "c-team", label: "Team", href: "/client/team", icon: IconUsers, roles: ["client_admin"] },
];

/** BizzMoney's own team (Super Admin console, /admin). */
export const ADMIN_NAV_ITEMS = [
  { id: "a-overview", label: "Overview", href: "/admin", icon: IconDashboard },
  { id: "a-agencies", label: "Agencies", href: "/admin/agencies", icon: IconStore },
  { id: "a-kyb", label: "KYB review", href: "/admin/kyb", icon: IconShieldCheck },
  { id: "a-clients", label: "Clients", href: "/admin/clients", icon: IconUsers },
  { id: "a-credit", label: "Credit", href: "/admin/credit", icon: IconBank },
  { id: "a-payments", label: "Payments", href: "/admin/payments", icon: IconTransactions },
  { id: "a-logs", label: "Logs", href: "/admin/logs", icon: IconServer },
  { id: "a-settings", label: "Settings", href: "/admin/settings", icon: IconSettings },
];

export const isAdminUser = (user) => user?.kind === "admin";
export const isAdminPath = (pathname = "") => pathname === "/admin" || pathname.startsWith("/admin/");

export const isClientUser = (user) => user?.kind === "client";

/** Agency or normal business — both use the main app (/dashboard…); only an agency has clients. */
export const isWorkspaceUser = (user) => user?.kind === "agency" || user?.kind === "business";
export const isBusinessUser = (user) => user?.kind === "business";

/** /client and /client/… — but not /clients (the agency's list). */
export const isClientPath = (pathname = "") => pathname === "/client" || pathname.startsWith("/client/");

/** The first page after sign-in for this user. */
export const homePath = (user) => (isClientUser(user) ? "/client" : isAdminUser(user) ? "/admin" : "/dashboard");

/** Where the logo / first breadcrumb goes for this user. */
export const homeFor = (user) =>
  isClientUser(user) ? { href: "/client", label: user.agency.name } : { href: homePath(user), label: "BizzMoney" };

/** Pages that are not in the sidebar but still need a title. */
const EXTRA_TITLES = {
  "/settings": "Settings",
  "/settings/branding": "Branding",
  "/settings/security": "Security",
  "/support": "Help & Support",
  "/client/settings": "Settings",
  "/client/ads/campaigns/new": "New campaign",
};

function canSee(item, user) {
  if (item.accountTypes && !item.accountTypes.includes(user.kind)) return false;
  if (item.roles && !item.roles.includes(user.role)) return false;
  if (item.permission && user.role !== "admin" && !user.permissions?.includes(item.permission)) return false;
  return true;
}

/** The nav filtered for one user. A group with no visible children is dropped. */
export function navForUser(user) {
  const items = isClientUser(user) ? CLIENT_NAV_ITEMS : isAdminUser(user) ? ADMIN_NAV_ITEMS : NAV_ITEMS;
  return items
    .filter((item) => canSee(item, user))
    .map((item) => (item.children ? { ...item, children: item.children.filter((c) => canSee(c, user)) } : item))
    .filter((item) => !item.children || item.children.length > 0);
}

const isMatch = (href, pathname) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * Finds the nav entry for a path. The longest matching href wins, so
 * /wallet/funding matches "Funding", not "Balance" (/wallet).
 * Returns { group, item } — group is the parent for sub-items, else null.
 */
export function findActive(items, pathname) {
  if (!pathname) return { group: null, item: null };
  let best = { group: null, item: null, length: -1 };

  for (const item of items) {
    const candidates = item.children ? item.children.map((child) => [item, child]) : [[null, item]];
    for (const [group, entry] of candidates) {
      if (isMatch(entry.href, pathname) && entry.href.length > best.length) {
        best = { group, item: entry, length: entry.href.length };
      }
    }
  }
  return { group: best.group, item: best.item };
}

/** Title and breadcrumb trail for the top bar. */
export function pageMeta(pathname) {
  const items = isClientPath(pathname ?? "")
    ? CLIENT_NAV_ITEMS
    : isAdminPath(pathname ?? "")
      ? ADMIN_NAV_ITEMS
      : NAV_ITEMS;
  const { group, item } = findActive(items, pathname);
  if (item) {
    const trail = group ? [group.label, item.label] : [item.label];
    // A page under a nav item with its own title (e.g. Campaigns → New campaign).
    const own = EXTRA_TITLES[pathname];
    return own ? { title: own, trail: [...trail, own] } : { title: item.label, trail };
  }
  // Longest match wins; sub-pages get their parent in the trail.
  const matches = Object.keys(EXTRA_TITLES)
    .filter((href) => isMatch(href, pathname ?? ""))
    .sort((a, b) => a.length - b.length);
  if (!matches.length) return { title: "", trail: [] };
  const trail = matches.map((href) => EXTRA_TITLES[href]);
  return { title: trail.at(-1), trail };
}
