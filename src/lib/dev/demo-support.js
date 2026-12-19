/**
 * Help & Support content (UI-9). BE-7: tickets go to the support inbox;
 * answers here are drafts until product and compliance review them.
 */
export const SUPPORT_EMAIL = "support@bizzmoney.example";

export const TOPICS = [
  { value: "wallet", label: "Wallet and transfers" },
  { value: "cards", label: "Cards" },
  { value: "clients", label: "Clients and credit" },
  { value: "ads", label: "Ad accounts and campaigns" },
  { value: "account", label: "Account, team and KYB" },
  { value: "other", label: "Something else" },
];

export const FAQ = [
  {
    id: "f1",
    topic: "wallet",
    q: "How long does a bank transfer take to reach my wallet?",
    a: "ACH transfers usually arrive in 1–3 business days. Wires sent before the bank's cut-off usually arrive the same business day. You can see each transfer's status under Wallet → Activity.",
    href: "/wallet",
  },
  {
    id: "f2",
    topic: "cards",
    q: "Why was a card payment declined?",
    a: "The most common reasons are the card's spend limit, a frozen card, a merchant the card's rules don't allow, or not enough money in the wallet. Open the card to see its limit and recent declines.",
    href: "/cards",
  },
  {
    id: "f3",
    topic: "clients",
    q: "How do I give a client credit?",
    a: "Open Credit, check the suggested limit from the client's BizzScore and press Review. Credit comes from your own wallet and can only be used on the client's ad cards.",
    href: "/credit",
  },
  {
    id: "f4",
    topic: "clients",
    q: "Can I change a client's campaigns?",
    a: "No. Clients connect their own ad accounts and run their own campaigns. You can see every campaign and its results under Ads, and you control the cards and money they spend from.",
    href: "/ads/campaigns",
  },
  {
    id: "f5",
    topic: "ads",
    q: "A client's ad account says “Needs re-login”. What do they do?",
    a: "The platform's sign-in expired. The client opens Ad accounts in their app and presses Reconnect. Spend and results catch up once it's connected again.",
  },
  {
    id: "f6",
    topic: "account",
    q: "How do I add someone to my team?",
    a: "Go to Team & Access and press Invite. Pick a role; you can change it or remove them later.",
    href: "/team",
  },
  {
    id: "f7",
    topic: "account",
    q: "How do cashback and referral credits work?",
    a: "Cashback grows with your clients' card spend each month; redeem it as ad credits or cash. Referral credits are paid once an agency you invited reaches the spend target.",
    href: "/rewards/cashback",
  },
];

export const TICKETS = [
  {
    id: "T-1042",
    subject: "Wire from our bank not showing",
    topic: "wallet",
    status: "waiting_on_you",
    updated: "Nov 26",
  },
  { id: "T-1031", subject: "Add a second admin", topic: "account", status: "solved", updated: "Nov 18" },
];
