/**
 * Demo agency clients (UI-6). Shapes match what the clients API will return
 * (BE-4). Fictional companies; emails use the reserved .example domain.
 */

import { campaignSummaries } from "./demo-ads";

export const AGENCY = { name: "Apex Growth", monogram: "AG", walletAvailable: 53000 };

export const CLIENTS = [
  {
    id: "northwind",
    name: "Northwind Outdoor",
    monogram: "NW",
    contact: { name: "Clara Jensen", email: "clara@northwind.example" },
    status: "active",
    since: "Oct 12",
    wallet: 4200,
    lastFunded: "Nov 24",
    cards: { active: 2, frozen: 0 },
    spendMonth: 18450,
    spendChange: 14.2,
    platforms: ["meta", "google", "tiktok", "pinterest"],
    score: 742,
    credit: { limit: 15000, used: 5100 },
    autoReplenish: { on: true, below: 1000, topUpTo: 5000 },
  },
  {
    id: "veloce",
    name: "Veloce Racing Gear",
    contact: { name: "Marcus Hale", email: "marcus@veloce.example" },
    status: "active",
    since: "Aug 3",
    wallet: 12800,
    lastFunded: "Nov 22",
    cards: { active: 4, frozen: 0 },
    spendMonth: 24110,
    spendChange: 5.1,
    platforms: ["meta", "google", "tiktok", "snapchat"],
    score: 781,
    credit: { limit: 30000, used: 12400 },
    ads: { activeCampaigns: 8, results: 1256, revenue: 75947 },
    autoReplenish: { on: true, below: 2500, topUpTo: 10000 },
  },
  {
    id: "aura",
    name: "Aura Living Deco",
    contact: { name: "Elena Park", email: "elena@auraliving.example" },
    status: "active",
    since: "Sep 18",
    wallet: 1650,
    lastFunded: "Nov 9",
    cards: { active: 2, frozen: 0 },
    spendMonth: 9340,
    spendChange: -3.4,
    platforms: ["meta", "pinterest", "google"],
    score: 668,
    credit: { limit: 8000, used: 2100 },
    ads: { activeCampaigns: 4, results: 772, revenue: 33624 },
    autoReplenish: { on: false, below: 500, topUpTo: 2500 },
  },
  {
    id: "solstice",
    name: "Solstice Tech Audio",
    contact: { name: "David Okafor", email: "david@solstice.example" },
    status: "active",
    since: "Jul 1",
    wallet: 8900,
    lastFunded: "Nov 18",
    cards: { active: 5, frozen: 0 },
    spendMonth: 31200,
    spendChange: 9.8,
    platforms: ["meta", "google", "linkedin"],
    score: 805,
    credit: { limit: 45000, used: 0 },
    ads: { activeCampaigns: 6, results: 1182, revenue: 74880 },
    autoReplenish: { on: false, below: 2000, topUpTo: 8000 },
  },
  {
    id: "kinetic",
    name: "Kinetic Zen Apparel",
    contact: { name: "Maya Torres", email: "maya@kineticzen.example" },
    status: "invited",
    since: "Nov 24",
    wallet: 5000,
    lastFunded: "Nov 24",
    cards: { active: 0, frozen: 0 },
    spendMonth: 0,
    spendChange: 0,
    platforms: [],
    score: null,
    credit: { limit: 0, used: 0 },
    ads: { activeCampaigns: 0, results: 0, revenue: 0 },
    autoReplenish: { on: false, below: 1000, topUpTo: 5000 },
  },
  {
    id: "orbit",
    name: "Orbit Peak Nutrition",
    contact: { name: "Liam Chen", email: "liam@orbitpeak.example" },
    status: "paused",
    since: "May 7",
    wallet: 340,
    lastFunded: "Oct 2",
    cards: { active: 0, frozen: 3 },
    spendMonth: 1120,
    spendChange: -61.2,
    platforms: ["meta", "google"],
    score: 571,
    credit: { limit: 0, used: 0 },
    ads: { activeCampaigns: 0, results: 40, revenue: 2016 },
    autoReplenish: { on: false, below: 500, topUpTo: 2000 },
  },
];

// ---------- Northwind detail (agency view + client app) ----------

// 30 days of spend and ROAS — a fixed curve, no randomness (stable renders).
export const NORTHWIND_DAILY = Array.from({ length: 30 }, (_, i) => {
  const spend = Math.round(420 + 140 * Math.sin(i / 3.2) + i * 9);
  const roas = Math.round((2.3 + 0.45 * Math.sin(i / 5 + 1) + i * 0.012) * 100) / 100;
  return { day: i < 5 ? `Oct ${27 + i}` : `Nov ${i - 4}`, spend, roas };
});

export const NORTHWIND = {
  totals: { spend: 18450, revenue: 51660, roas: 2.8 },
  cards: [
    {
      id: "nw_4821",
      nickname: "Meta Primary",
      last4: "4821",
      exp: "08/28",
      color: "blue",
      status: "active",
      spent: 8200,
      limit: 10000,
      resetsIn: "5 days",
    },
    {
      id: "nw_9104",
      nickname: "Google Ads Scaled",
      last4: "9104",
      exp: "11/27",
      color: "teal",
      status: "active",
      spent: 4100,
      limit: 8000,
      resetsIn: "5 days",
    },
  ],
  adAccounts: [
    {
      id: "a1",
      accountId: "act_849201",
      spend30: 9820,
      platform: "meta",
      name: "Northwind Outdoor US",
      status: "connected",
      card: "4821",
      synced: "10 min ago",
    },
    {
      id: "a2",
      accountId: "910-482-1104",
      spend30: 6450,
      platform: "google",
      name: "Northwind Search & PMax",
      status: "connected",
      card: "9104",
      synced: "25 min ago",
    },
    {
      id: "a3",
      accountId: "tt_331290",
      spend30: 1280,
      platform: "tiktok",
      name: "Northwind Creative Lab",
      status: "connected",
      card: "4821",
      synced: "1 h ago",
    },
    {
      id: "a4",
      accountId: "pin_552019",
      spend30: 900,
      platform: "pinterest",
      name: "Northwind Home Catalog",
      status: "needs_login",
      card: "4821",
      synced: "2 days ago",
    },
  ],
  // One source with the Ads Manager tree (lib/dev/demo-ads.js).
  campaigns: campaignSummaries(),

  activity: [
    {
      id: "w1",
      kind: "allocation",
      title: "Allocation from Apex Growth",
      meta: "Nov 24 · Auto-replenish",
      amount: 5000,
    },
    { id: "w2", kind: "spend", title: "Meta Ads", meta: "Nov 23 · Card •••• 4821", amount: -2450 },
    { id: "w3", kind: "spend", title: "Google Ads", meta: "Nov 21 · Card •••• 9104", amount: -1820 },
    {
      id: "w4",
      kind: "allocation",
      title: "Allocation from Apex Growth",
      meta: "Nov 20 · Q4 budget top-up",
      amount: 2500,
    },
  ],
  // Monthly statements from the agency: ad spend (paid by the agency) + agency
  // fee (10%). `credit` is the part of that spend that used the client's credit.
  // "open" = this month so far; "due" = waiting for payment.
  statements: [
    {
      id: "s3",
      month: "November",
      period: "Nov 1 – Nov 30",
      spend: 18450,
      fee: 1845,
      credit: 5100,
      total: 20295,
      status: "open",
      due: "Dec 5",
    },
    {
      id: "s1",
      month: "October",
      period: "Oct 1 – Oct 31",
      spend: 16210,
      fee: 1621,
      credit: 3200,
      total: 17831,
      status: "due",
      due: "Nov 30",
    },
    {
      id: "s2",
      month: "September",
      period: "Sep 1 – Sep 30",
      spend: 14980,
      fee: 1498,
      credit: 0,
      total: 16478,
      status: "paid",
      paidOn: "Oct 4",
    },
  ],
  feePercent: 10,
  // Client wallet ledger, newest first. amount > 0 = money in. Balances are
  // worked out below from today's wallet balance, so they always add up.
  ledger: [
    { id: "l0", date: "Nov 24", title: "Meta Ads", meta: "Card •••• 4821", kind: "spend", amount: -800 },
    {
      id: "l1",
      date: "Nov 24",
      title: "Allocation from Apex Growth",
      meta: "Auto-replenish (went below $1,000)",
      kind: "in",
      amount: 4150,
    },
    { id: "l2", date: "Nov 23", title: "Meta Ads", meta: "Card •••• 4821", kind: "spend", amount: -2450 },
    { id: "l3", date: "Nov 22", title: "TikTok Ads", meta: "Card •••• 4821", kind: "spend", amount: -640 },
    { id: "l4", date: "Nov 21", title: "Google Ads", meta: "Card •••• 9104", kind: "spend", amount: -1820 },
    { id: "l5", date: "Nov 21", title: "Refund · Meta Ads", meta: "Card •••• 4821", kind: "in", amount: 210 },
    {
      id: "l6",
      date: "Nov 20",
      title: "Allocation from Apex Growth",
      meta: "Q4 budget top-up",
      kind: "in",
      amount: 2500,
    },
    { id: "l7", date: "Nov 18", title: "Meta Ads", meta: "Card •••• 4821", kind: "spend", amount: -1980 },
    { id: "l8", date: "Nov 15", title: "Pinterest Ads", meta: "Card •••• 4821", kind: "spend", amount: -520 },
  ],
  team: [
    {
      id: "t1",
      name: "Clara Jensen",
      email: "clara@northwind.example",
      role: "client_admin",
      status: "active",
      lastActive: "Now",
    },
    {
      id: "t2",
      name: "Ben Ortiz",
      email: "ben@northwind.example",
      role: "client_member",
      status: "active",
      lastActive: "2 hours ago",
    },
    {
      id: "t3",
      name: "Priya Shah",
      email: "priya@northwind.example",
      role: "client_member",
      status: "active",
      lastActive: "Yesterday",
    },
    {
      id: "t4",
      name: "",
      email: "sam@northwind.example",
      role: "client_member",
      status: "invited",
      lastActive: "Invited Nov 23",
    },
  ],
};

/** The client app's signed-in user (Phase 2: the session). */
export const DEMO_CLIENT_USER = {
  kind: "client",
  name: "Clara Jensen",
  title: "Marketing Director",
  email: "clara@northwind.example",
  role: "client_admin",
  businessName: "Northwind Outdoor",
  clientId: "northwind",
  agency: AGENCY,
  permissions: [],
};

/**
 * Detail data for one client. Northwind has full demo data; other active
 * clients get the same daily curve scaled to their spend and empty lists.
 */
export function clientDetail(id) {
  if (id === "northwind") return { ...NORTHWIND, daily: NORTHWIND_DAILY };
  const client = CLIENTS.find((c) => c.id === id);
  const scale = client?.spendMonth ? client.spendMonth / NORTHWIND.totals.spend : 0;
  return {
    totals: { spend: client?.spendMonth ?? 0, revenue: Math.round((client?.spendMonth ?? 0) * 2.6), roas: 2.6 },
    daily: scale ? NORTHWIND_DAILY.map((d) => ({ ...d, spend: Math.round(d.spend * scale) })) : [],
    cards: [],
    adAccounts: [],
    campaigns: [],
    activity: [],
    statements: [],
  };
}

// Balance after each ledger entry, walking back from today's balance.
{
  let after = CLIENTS.find((c) => c.id === "northwind").wallet;
  for (const entry of NORTHWIND.ledger) {
    entry.balance = after;
    after -= entry.amount;
  }
}
