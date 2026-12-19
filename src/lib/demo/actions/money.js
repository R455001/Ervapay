import { bumpDemoData, getCurrentUser } from "@/lib/demo/session";
import {
  BankError,
  createBankSetup,
  listBanks,
  toUiBank,
  finishBankSetup,
  removeBank,
  setDefaultBank,
} from "@/lib/demo/banks";
import { TransferError, addFunds, withdraw } from "@/lib/demo/transfers";
import { balances, getFinancialAccount } from "@/lib/demo/wallet";
import { isWorkspaceUser } from "@/lib/auth/nav";

/**
 * Banks + money movement (demo data — src/mock). Each action checks its own
 * permission; the services check every money rule again.
 * Results: { ok… } or { error } — never a thrown error to the client.
 */

async function agencyUser(permission) {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  if (!isWorkspaceUser(user) || !user.permissions.includes(permission))
    return { error: "You don't have permission to do this." };
  return { user };
}

/** Known errors keep their message; anything else is logged and stays generic. */
async function run(permission, fn) {
  const { user, error } = await agencyUser(permission);
  if (error) return { error };
  try {
    return await fn(user);
  } catch (e) {
    if (e instanceof BankError || e instanceof TransferError) return { error: e.message };
    console.error("money action failed", e);
    return { error: "Something went wrong. Try again in a minute." };
  }
}

/** Pages re-read the demo data after a change. */
const refresh = () => bumpDemoData();

/**
 * What the Add funds / Withdraw dialogs need when they open: linked banks and
 * (withdraw) the available balance — always fresh, never from page props.
 */
export async function transferOptionsAction(kind) {
  return run(kind === "out" ? "va.withdraw" : "va.fund", async (user) => {
    const fa = await getFinancialAccount(user.businessId);
    if (fa?.status !== "open") return { walletOpen: false, banks: [], available: 0 };
    const [banks, bal] = await Promise.all([listBanks(user.businessId), balances(user.businessId)]);
    return { walletOpen: true, banks: banks.map(toUiBank), available: bal.cash / 100 };
  });
}

export async function startBankLinkAction() {
  return run("business.manage", (user) => createBankSetup(user));
}

/** `bank` is what startBankLinkAction's demo picker returned ({ name, last4, accountType }). */
export async function finishBankLinkAction(bank) {
  return run("business.manage", async (user) => {
    if (!bank || typeof bank.name !== "string") return { error: "Invalid bank link." };
    const saved = await finishBankSetup(user, bank);
    refresh();
    return { bank: { name: saved.bankName, last4: saved.last4, status: saved.status } };
  });
}

export async function setDefaultBankAction(bankId) {
  return run("business.manage", async (user) => {
    const bank = await setDefaultBank(user.businessId, String(bankId));
    refresh();
    return { ok: true, name: bank.bankName, last4: bank.last4 };
  });
}

export async function removeBankAction(bankId) {
  return run("business.manage", async (user) => {
    const bank = await removeBank(user.businessId, String(bankId));
    refresh();
    return { ok: true, name: bank.bankName, last4: bank.last4 };
  });
}

export async function addFundsAction({ bankId, amount, key }) {
  return run("va.fund", async (user) => {
    const t = await addFunds(user, { bankId: String(bankId), dollars: Number(amount), key: String(key) });
    refresh();
    return { ok: true, status: t.status };
  });
}

export async function withdrawAction({ bankId, amount, note, key }) {
  return run("va.withdraw", async (user) => {
    const t = await withdraw(user, {
      bankId: String(bankId),
      dollars: Number(amount),
      note: note ? String(note).trim() : "",
      key: String(key),
    });
    refresh();
    return { ok: true, status: t.status, expectedArrival: t.expectedArrival?.toISOString() ?? null };
  });
}
