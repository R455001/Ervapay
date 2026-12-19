/**
 * Demo credit + rewards data (UI-8). Numbers come from the clients data so
 * the agency, the client and the admin screens agree. BE-6: the BizzScore
 * job, credit ledger, cashback and referrals replace this file.
 */
import { CLIENTS } from "./demo-clients";

// ---------- BizzScore (Northwind) ----------
/** score: 0–1 how well the client does on that factor. */
export const SCORE_FACTORS = [
  { id: "repay", label: "On-time repayments", weight: 30, score: 1, text: "All 6 repayments were on time." },
  { id: "results", label: "Campaign results", weight: 25, score: 0.82, text: "ROAS 3.0×, steady for 8 weeks." },
  { id: "steady", label: "Steady spend", weight: 15, score: 0.78, text: "Spend stayed within ±20% each week." },
  { id: "use", label: "Credit use", weight: 15, score: 0.7, text: "34% of your limit used — under 50% helps." },
  { id: "health", label: "Ad account health", weight: 10, score: 0.6, text: "1 ad was rejected this month." },
  { id: "age", label: "Account age", weight: 5, score: 0.35, text: "A client for 7 weeks — this grows on its own." },
];

export const SCORE_HISTORY = [
  { month: "Jun", score: 680 },
  { month: "Jul", score: 692 },
  { month: "Aug", score: 704 },
  { month: "Sep", score: 716 },
  { month: "Oct", score: 730 },
  { month: "Nov", score: 742 },
];

export const SCORE_TIPS = [
  {
    title: "Keep repaying on time",
    text: "Repayments come out of your wallet automatically — keep enough in it before each due date.",
  },
  { title: "Use less than half your limit", text: "Spreading spend over the month keeps credit use low." },
  { title: "Fix rejected ads quickly", text: "Edit or remove rejected ads so your ad accounts stay healthy." },
];

// ---------- Client credit (Northwind) ----------
export const NORTHWIND_CREDIT = {
  repayments: [
    { id: "p1", due: "Nov 24", amount: 1700, status: "paid" },
    { id: "p2", due: "Dec 1", amount: 1700, status: "scheduled" },
    { id: "p3", due: "Dec 8", amount: 1700, status: "scheduled" },
  ],
  activity: [
    { id: "x1", date: "Nov 24", kind: "repayment", text: "Repayment from your wallet", amount: -1700 },
    { id: "x2", date: "Nov 23", kind: "use", text: "Used on card •••• 4821 (Meta Ads)", amount: 2450 },
    { id: "x3", date: "Nov 21", kind: "use", text: "Used on card •••• 9104 (Google Ads)", amount: 1820 },
    { id: "x4", date: "Nov 17", kind: "repayment", text: "Repayment from your wallet", amount: -1700 },
    { id: "x5", date: "Nov 12", kind: "limit", text: "Limit raised to $15,000 by Apex Growth", amount: 0 },
  ],
};

// ---------- Agency credit policy ----------
export const CREDIT_POLICY = {
  minScore: 650,
  autoApprove: { on: true, upTo: 10000 },
  feePercent: 1.2,
  cycle: "weekly",
};

/** Per-client credit row for the agency (next repayment = ~1/3 of used, weekly). */
export const creditRows = () =>
  CLIENTS.filter((c) => c.status !== "invited").map((c) => ({
    id: c.id,
    name: c.name,
    monogram: c.monogram,
    score: c.score,
    avgSpend: c.spendMonth,
    limit: c.credit.limit,
    used: c.credit.used,
    nextRepay: c.credit.used ? Math.round(c.credit.used / 3 / 10) * 10 : 0,
    nextDate: "Dec 1",
    status: c.status === "paused" ? "paused" : "on_track",
  }));

export const REPAID_THIS_MONTH = 12300;

// ---------- Cashback ----------
export const CASHBACK_TIERS = [
  { id: "starter", label: "Starter", rate: 0.5, from: 0, to: 25000 },
  { id: "growth", label: "Growth", rate: 1, from: 25000, to: 75000 },
  { id: "scale", label: "Scale", rate: 1.5, from: 75000, to: null },
];
export const tierFor = (spend) => [...CASHBACK_TIERS].reverse().find((t) => spend >= t.from);

/** Monthly history (oldest last). This month's spend is the clients' total. */
export const cashbackHistory = () => {
  const now = CLIENTS.reduce((s, c) => s + c.spendMonth, 0);
  return [
    { month: "November", spend: now, status: "pending" },
    { month: "October", spend: 78410, status: "available" },
    { month: "September", spend: 64120, status: "redeemed" },
    { month: "August", spend: 58900, status: "redeemed" },
    { month: "July", spend: 42300, status: "redeemed" },
  ].map((m) => {
    const tier = tierFor(m.spend);
    return { ...m, tier, cashback: Math.round(m.spend * tier.rate) / 100 };
  });
};

// ---------- Referrals ----------
export const REFERRAL = { link: "https://bizzmoney.app/r/apex-growth", reward: 500, target: 10000 };
export const REFERRALS = [
  { id: "f1", name: "Kinetic Brand Partners", invited: "Oct 14", status: "rewarded", spend: 10000 },
  { id: "f2", name: "Horizon Scale Media", invited: "Nov 2", status: "spending", spend: 6450 },
  { id: "f3", name: "Beacon Digital Labs", invited: "Nov 15", status: "verifying", spend: 0 },
  { id: "f4", name: "Vibe Growth Collective", invited: "Nov 20", status: "signed_up", spend: 0 },
  { id: "f5", name: "Lumina Ad Studio", invited: "Nov 24", status: "invited", spend: 0 },
  { id: "f6", name: "Nexus Commerce Agency", invited: "Nov 26", status: "invited", spend: 0 },
];
