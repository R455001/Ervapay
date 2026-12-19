/** Pure — shared by the KYB service and its tests. */

/** Stripe account → our KYB status. */
export function kybStatusFrom(account) {
  const req = account.requirements ?? {};
  if (req.disabled_reason?.startsWith("rejected")) return "rejected";
  if (!account.details_submitted) return "in_progress";
  if ((req.past_due?.length ?? 0) + (req.currently_due?.length ?? 0) > 0) return "action_required";
  const caps = Object.values(account.capabilities ?? {});
  if (caps.length && caps.every((c) => c === "active")) return "verified";
  return "in_review";
}
