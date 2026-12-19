import { z } from "zod";
import { store } from "./store";

/** Demo profile + signed-in devices (Settings). */

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  title: z.string().trim().max(80),
});

export async function updateProfile(currentUser, input) {
  const values = profileSchema.parse(input);
  const u = store().users.find((x) => x.id === currentUser.id);
  if (!u) return;
  u.name = values.name;
  u.title = values.title || undefined;
}

/** Ends one of the user's other devices (never the current one). */
export async function revokeDevice(userId, sessionId) {
  const list = store().devices[userId];
  if (list) store().devices[userId] = list.filter((d) => d.current || d.id !== sessionId);
}

export async function revokeOtherDevices(userId) {
  const list = store().devices[userId];
  if (list) store().devices[userId] = list.filter((d) => d.current);
}
