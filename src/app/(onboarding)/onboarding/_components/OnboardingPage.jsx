"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getKyb } from "@/lib/demo/kyb";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import KybOnboarding, { KybFrame } from "./KybOnboarding";

/** Demo KYB row → the form, or the review screen once submitted. */
export default function OnboardingPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const kyb = useDemoData(() => getKyb(user.businessId), [user.businessId]);
  const canEdit = user.permissions.includes("business.manage");
  const open = kyb === null || (kyb && (kyb.status === "in_progress" || kyb.status === "action_required"));
  const toReview = kyb !== undefined && (!open || (!canEdit && kyb));

  useEffect(() => {
    if (toReview) router.replace("/onboarding/review");
  }, [toReview, router]);

  if (kyb === undefined || toReview) return <KybFrame loading />;
  return (
    <KybOnboarding canEdit={canEdit} mode={kyb?.status === "action_required" ? "update" : kyb ? "resume" : "start"} />
  );
}
