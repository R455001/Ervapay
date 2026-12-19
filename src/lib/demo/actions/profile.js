import { bumpDemoData, getCurrentUser } from "@/lib/demo/session";
import { updateProfile } from "@/lib/demo/accounts";

/** Settings → Profile (agency and client apps). The session decides whose profile. */
export async function updateProfileAction(values) {
  const user = await getCurrentUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  try {
    await updateProfile(user, values);
    bumpDemoData();
    return { ok: true };
  } catch (error) {
    if (error?.name === "ZodError") return { error: "Check the highlighted fields and try again." };
    console.error("updateProfile failed", error);
    return { error: "Couldn't save your profile. Please try again." };
  }
}
