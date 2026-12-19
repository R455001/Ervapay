import { newId, store } from "./store";

/** Demo linked banks — same shapes as the real banks service. */

export class BankError extends Error {}

/** Banks the demo picker "finds" (fictional names; Stripe test routing). */
const DEMO_BANKS = [
  { bankName: "Cedar Valley Bank", accountType: "checking", routingLast4: "0000" },
  { bankName: "Granite Savings", accountType: "savings", routingLast4: "0000" },
  { bankName: "Bayside Commercial", accountType: "checking", routingLast4: "0000" },
];

const banksOf = (businessId) => store().businesses[businessId]?.banks ?? [];

/** Bank row → what the UI shows (BankCard, BankSelect). */
export function toUiBank(b) {
  return {
    id: b.id,
    bank: b.bankName,
    account: b.accountType === "savings" ? "Business savings" : "Business checking",
    last4: b.last4,
    routingLast4: b.routingLast4,
    rails: "ACH",
    status: b.status,
    isDefault: b.isDefault,
    verifyUrl: null,
    linkedAt: b.createdAt.toISOString(),
  };
}

/** Banks shown in the app (not removed), default first. */
export async function listBanks(businessId) {
  return banksOf(businessId)
    .filter((b) => b.status !== "removed")
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.createdAt - b.createdAt);
}

export async function getBank(businessId, bankId) {
  return banksOf(businessId).find((b) => b.id === bankId) ?? null;
}

/** Step 1 of linking: the bank the demo "picker" returns (real app: Stripe Financial Connections). */
export async function createBankSetup(user) {
  if (!store().businesses[user.businessId]?.wallet)
    throw new BankError("Open your wallet first — verify your business.");
  const used = new Set(banksOf(user.businessId).map((b) => b.bankName));
  const pick = DEMO_BANKS.find((b) => !used.has(b.bankName)) ?? DEMO_BANKS[0];
  return {
    setupId: newId("seti"),
    holderName: user.businessName,
    bank: {
      name: pick.bankName,
      last4: String(Math.floor(1000 + Math.random() * 9000)),
      accountType: pick.accountType,
    },
  };
}

/** Step 2: the agency authorized ACH → the bank is saved (active right away in the demo). */
export async function finishBankSetup(user, bank) {
  const list = banksOf(user.businessId);
  const row = {
    id: newId("bank"),
    bankName: String(bank?.name ?? "Bank account"),
    accountType: bank?.accountType === "savings" ? "savings" : "checking",
    last4: String(bank?.last4 ?? "0000").slice(-4),
    routingLast4: "0000",
    status: "active",
    isDefault: !list.some((b) => b.status !== "removed"),
    createdAt: new Date(),
  };
  list.push(row);
  return row;
}

export async function setDefaultBank(businessId, bankId) {
  const bank = await getBank(businessId, bankId);
  if (!bank || bank.status === "removed") throw new BankError("That bank isn't linked.");
  if (bank.status !== "active") throw new BankError("Confirm the two small deposits before using this bank.");
  for (const b of banksOf(businessId)) b.isDefault = b.id === bank.id;
  return bank;
}

export async function removeBank(businessId, bankId) {
  const bank = await getBank(businessId, bankId);
  if (!bank || bank.status === "removed") throw new BankError("That bank isn't linked.");
  const busy = store().businesses[businessId].transfers.some((t) => t.bankId === bank.id && t.status === "processing");
  if (busy) throw new BankError("This bank has a transfer in progress. Remove it once the transfer finishes.");
  bank.status = "removed";
  if (bank.isDefault) {
    bank.isDefault = false;
    const next = banksOf(businessId).find((b) => b.status === "active");
    if (next) next.isDefault = true;
  }
  return bank;
}
