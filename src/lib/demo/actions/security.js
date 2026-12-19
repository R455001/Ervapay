import { z } from "zod";
import { bumpDemoData, getCurrentUser } from "@/lib/demo/session";
import { revokeDevice, revokeOtherDevices } from "@/lib/demo/accounts";

/** Settings → Security → Signed-in devices (demo list). */
export async function signOutDeviceAction(sessionId) {
  const current = await getCurrentUser();
  if (!current) return { error: "Your session ended. Sign in again." };
  const id = z.string().min(1).max(200).safeParse(sessionId);
  if (!id.success) return { error: "That device wasn't found." };
  await revokeDevice(current.id, id.data);
  bumpDemoData();
  return { ok: true };
}

export async function signOutOtherDevicesAction() {
  const current = await getCurrentUser();
  if (!current) return { error: "Your session ended. Sign in again." };
  await revokeOtherDevices(current.id);
  bumpDemoData();
  return { ok: true };
}
