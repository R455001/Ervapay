/**
 * Bell notifications per kind of user (UI-10). BE-7: a notifications table
 * fed by the same events as email alerts; read state saved per user.
 *   { id, tone, title, text, when, href, unread }
 */
export const AGENCY_NOTIFICATIONS = [
  {
    id: "n1",
    tone: "warning",
    title: "Northwind Outdoor asked for a higher limit",
    text: "$25,000 requested · BizzScore 742",
    when: "12 min ago",
    href: "/credit",
    unread: true,
  },
  {
    id: "n2",
    tone: "danger",
    title: "Card declined: Meta Ads – US",
    text: "•••• 4821 hit its monthly limit at Meta Ads",
    when: "1 h ago",
    href: "/cards",
    unread: true,
  },
  {
    id: "n3",
    tone: "warning",
    title: "Northwind's Meta account needs re-login",
    text: "Spend and results stopped syncing",
    when: "3 h ago",
    href: "/clients/northwind",
    unread: true,
  },
  {
    id: "n4",
    tone: "success",
    title: "Wire received: $25,000.00",
    text: "Added to your wallet",
    when: "Yesterday",
    href: "/wallet",
    unread: false,
  },
  {
    id: "n5",
    tone: "info",
    title: "October cashback is ready",
    text: "Redeem it as ad credits or cash",
    when: "Nov 1",
    href: "/rewards/cashback",
    unread: false,
  },
];

export const CLIENT_NOTIFICATIONS = [
  {
    id: "c1",
    tone: "danger",
    title: "Ad rejected on Black Friday Early Access",
    text: "“Story Banner Promo 20% Off” needs changes",
    when: "35 min ago",
    href: "/client/ads/campaigns",
    unread: true,
  },
  {
    id: "c2",
    tone: "warning",
    title: "Meta Primary is at 82% of its limit",
    text: "Resets in 5 days",
    when: "2 h ago",
    href: "/client/cards",
    unread: true,
  },
  {
    id: "c3",
    tone: "info",
    title: "Credit repayment on Dec 1",
    text: "$1,700.00 from your wallet",
    when: "Yesterday",
    href: "/client/credit",
    unread: false,
  },
  {
    id: "c4",
    tone: "success",
    title: "Apex Growth added $5,000.00",
    text: "To your wallet",
    when: "Nov 24",
    href: "/client/wallet",
    unread: false,
  },
];

export const ADMIN_NOTIFICATIONS = [
  {
    id: "a1",
    tone: "warning",
    title: "KYB waiting 38 hours",
    text: "Horizon Scale Media LLC · mail-drop flag",
    when: "Now",
    href: "/admin/kyb",
    unread: true,
  },
  {
    id: "a2",
    tone: "danger",
    title: "Meta webhook failing",
    text: "502 after 3 retries",
    when: "8 min ago",
    href: "/admin/logs",
    unread: true,
  },
  {
    id: "a3",
    tone: "danger",
    title: "Top-up failed: Klarity Ads",
    text: "$15,000.00 · R01 not enough funds",
    when: "30 min ago",
    href: "/admin/payments",
    unread: true,
  },
  {
    id: "a4",
    tone: "info",
    title: "New agency signed up",
    text: "Lumina Ad Studio · KYB not started",
    when: "2 h ago",
    href: "/admin/agencies",
    unread: false,
  },
];
