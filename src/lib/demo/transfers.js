import { FUNDING_METHODS, WITHDRAW, amountError, toCents } from "@/lib/money";
import { getBank } from "./banks";
import { newId, store } from "./store";
import { bookActivity, settleDue } from "./wallet";

/**
 * Demo Add funds / Withdraw — same shapes as the real transfers service.
 * A transfer stays "processing" briefly, then completes on the next read
 * (wallet.settleDue; the real app waits 1–3 business days for ACH).
 */

export class TransferError extends Error {}

const ACH = FUNDING_METHODS.find((m) => m.id === "ach");
const DAY = 864e5;

const biz = (businessId) => store().businesses[businessId];

export async function listTransfers(businessId, limit = 25) {
  settleDue(businessId);
  const b = biz(businessId);
  if (!b) return [];
  return [...b.transfers]
    .sort((x, y) => y.createdAt - x.createdAt)
    .slice(0, limit)
    .map((t) => {
      const bank = b.banks.find((k) => k.id === t.bankId);
      return {
        id: t.id,
        direction: t.direction,
        amount: t.amount / 100,
        status: t.status,
        note: t.note,
        failureReason: t.failureReason,
        expectedArrival: t.expectedArrival,
        createdAt: t.createdAt,
        bankName: bank?.bankName ?? "Bank account",
        last4: bank?.last4 ?? "••••",
      };
    });
}

async function usableBank(businessId, bankId) {
  if (!biz(businessId)?.wallet) throw new TransferError("Open your wallet first — verify your business.");
  const bank = await getBank(businessId, bankId);
  if (!bank || bank.status === "removed") throw new TransferError("Choose a linked bank.");
  if (bank.status !== "active") throw new TransferError("Confirm the two small deposits before using this bank.");
  return bank;
}

/** One transfer per idempotency key: a double-click returns the first one. */
function existing(businessId, key) {
  if (!key || key.length > 80) throw new TransferError("Something went wrong. Try again.");
  return biz(businessId).transfers.find((t) => t.key === key) ?? null;
}

/** Add funds: pull `dollars` from a linked bank by ACH. */
export async function addFunds(user, { bankId, dollars, key }) {
  const error = amountError(dollars, ACH);
  if (error) throw new TransferError(error);
  const bank = await usableBank(user.businessId, bankId);
  const repeat = existing(user.businessId, key);
  if (repeat) return repeat;
  const t = {
    id: newId("tr"),
    key,
    direction: "in",
    amount: toCents(dollars),
    status: "processing",
    note: null,
    failureReason: null,
    expectedArrival: new Date(Date.now() + 2 * DAY),
    createdAt: new Date(),
    bankId: bank.id,
  };
  biz(user.businessId).transfers.push(t);
  const actId = bookActivity(user.businessId, {
    amount: t.amount,
    flowType: "inbound_transfer",
    description: `ACH from ${bank.bankName} •••• ${bank.last4}`,
    status: "open",
  });
  const act = biz(user.businessId).wallet.activity.find((a) => a.id === actId);
  if (act) act.transferId = t.id;
  return t;
}

/** Withdraw: send `dollars` from the wallet to a linked bank by ACH. */
export async function withdraw(user, { bankId, dollars, note, key }) {
  const cash = biz(user.businessId)?.wallet?.cash ?? 0;
  const error = amountError(dollars, { ...WITHDRAW, label: "A withdrawal", available: cash / 100 });
  if (error) throw new TransferError(error);
  if (note && note.length > 140) throw new TransferError("Keep the note under 140 characters");
  const bank = await usableBank(user.businessId, bankId);
  const repeat = existing(user.businessId, key);
  if (repeat) return repeat;
  const t = {
    id: newId("tr"),
    key,
    direction: "out",
    amount: toCents(dollars),
    status: "processing",
    note: note || null,
    failureReason: null,
    expectedArrival: new Date(Date.now() + DAY),
    createdAt: new Date(),
    bankId: bank.id,
  };
  biz(user.businessId).transfers.push(t);
  // Money leaves the available balance right away.
  bookActivity(user.businessId, {
    amount: -t.amount,
    flowType: "outbound_transfer",
    description: `Withdrawal to ${bank.bankName} •••• ${bank.last4}`,
  });
  return t;
}
