import { bumpDemoData, getCurrentUser } from "@/lib/demo/session";
import { saveKyb } from "@/lib/demo/kyb";
import { isWorkspaceUser } from "@/lib/auth/nav";

/** Agency members who may fill in KYB (role admin / finance — permission business.manage). */
async function kybUser() {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  if (!isWorkspaceUser(user) || !user.permissions.includes("business.manage"))
    return { error: "Only an admin of your agency can complete verification." };
  return { user };
}

/**
 * Saves the demo verification form. `submit` sends it for review (demo: it
 * clears by itself a few seconds later and the wallet opens).
 */
export async function saveKybAction(answers, { submit = false } = {}) {
  const { user, error } = await kybUser();
  if (error) return { error };
  const kyb = await saveKyb(user.businessId, answers ?? {}, { submit });
  bumpDemoData();
  return { status: kyb?.status ?? null };
}
