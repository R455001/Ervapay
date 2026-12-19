import { activityFromTransaction } from "@/lib/ledger";
import { store } from "./store";

/** Demo wallet — same return shapes as the real wallet service (dollars to the UI). */

const biz = (businessId) => store().businesses[businessId] ?? null;

/** % change, or null when there was nothing before (the UI then says "Added …"). */
const pctChange = (now, before) => (before > 0 ? ((now - before) / before) * 100 : null);

/** The wallet "financial account", or null before verification. */
export async function getFinancialAccount(businessId) {
  const w = biz(businessId)?.wallet;
  if (!w) return null;
  return {
    status: "open",
    activeFeatures: ["card_issuing", "financial_addresses.aba", "inbound_transfers.ach", "outbound_transfers.ach"],
    pendingFeatures: [],
  };
}

/** Bucket balances in cents. */
export async function balances(businessId) {
  const w = biz(businessId)?.wallet;
  return { cash: w?.cash ?? 0, inbound_pending: w?.inboundPending ?? 0, outbound_pending: 0 };
}

/** Records a money movement on the wallet (cents, signed) and keeps today's history point current. */
export function bookActivity(businessId, { amount, flowType, description, status = "posted" }) {
  const w = biz(businessId)?.wallet;
  if (!w) return;
  const id = `act_${Date.now().toString(36)}`;
  w.activity.unshift({ id, amount, flowType, description, at: new Date(), status });
  if (status === "posted") w.cash += amount;
  else if (amount > 0) w.inboundPending += amount;
  w.history[w.history.length - 1] = w.cash;
  return id;
}

const SETTLE_AFTER = 45_000;

/** Completes demo transfers that have waited long enough. */
export function settleDue(businessId) {
  const b = biz(businessId);
  if (!b?.wallet) return;
  for (const t of b.transfers) {
    if (t.status !== "processing" || t.demoHold || Date.now() - t.createdAt < SETTLE_AFTER) continue;
    t.status = "completed";
    if (t.direction === "in") {
      b.wallet.inboundPending = Math.max(0, b.wallet.inboundPending - t.amount);
      const pending = b.wallet.activity.find((a) => a.transferId === t.id);
      if (pending) pending.status = "posted";
      b.wallet.cash += t.amount;
      b.wallet.history[b.wallet.history.length - 1] = b.wallet.cash;
    }
  }
}

/** Everything the wallet page shows, in dollars. null = no wallet yet. */
export async function getWallet(businessId) {
  settleDue(businessId);
  const b = biz(businessId);
  const w = b?.wallet;
  if (!w) return null;
  const days = w.history.map((cents, i) => {
    const date = new Date(Date.now() - (w.history.length - 1 - i) * 864e5);
    return { label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), balance: cents / 100 };
  });
  const yearDays = Math.ceil((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 864e5);
  const net = w.cash + w.inboundPending;
  return {
    ready: true,
    balance: { available: w.cash / 100, changeThisWeek: pctChange(w.cash, w.history.at(-8)) },
    pendingInflow: { amount: w.inboundPending / 100 },
    pendingOutflow: { amount: 0 },
    reservedForCards: {
      amount: b.payments.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0) / 100,
      activeCards: b.cards.filter((c) => c.status === "active").length,
    },
    netAssets: { amount: net / 100, change: pctChange(net, w.history[0]) },
    account: { holder: b.name, bank: w.account.bank, routing: w.account.routing, last4: w.account.number.slice(-4) },
    activity: w.activity.slice(0, 25).map((a) =>
      activityFromTransaction({
        id: a.id,
        amount: a.amount,
        flowType: a.flowType,
        description: a.description,
        stripeCreatedAt: a.at,
        status: a.status,
      }),
    ),
    series: { "7D": days.slice(-7), "30D": days.slice(-30), "90D": days, YTD: days.slice(-Math.min(90, yearDays)) },
  };
}

export async function revealAccountNumber(businessId) {
  return biz(businessId)?.wallet?.account.number ?? null;
}

/** Opens the wallet once the business is verified (demo: right after KYB clears). */
export function openWallet(businessId) {
  const b = biz(businessId);
  if (!b || b.wallet) return;
  b.wallet = {
    cash: 0,
    inboundPending: 0,
    history: Array(90).fill(0),
    account: { bank: "Partner bank", routing: "110000000", number: `0000${Math.floor(1e7 + Math.random() * 9e7)}` },
    activity: [],
  };
}
