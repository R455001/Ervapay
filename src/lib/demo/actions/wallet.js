import { getCurrentUser } from "@/lib/demo/session";
import { revealAccountNumber } from "@/lib/demo/wallet";
import { isWorkspaceUser } from "@/lib/auth/nav";

/** Full wallet account number for the reveal / copy buttons (permission va.view). */
export async function revealAccountNumberAction() {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  if (!isWorkspaceUser(user) || !user.permissions.includes("va.view"))
    return { error: "You don't have access to the wallet." };
  try {
    const number = await revealAccountNumber(user.businessId);
    return number ? { number } : { error: "The account number isn't ready yet." };
  } catch (e) {
    console.error("reveal account number failed", e);
    return { error: "Couldn't load the account number. Try again." };
  }
}
