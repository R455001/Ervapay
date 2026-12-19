"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getKyb } from "@/lib/demo/kyb";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import ReviewStatus from "./ReviewStatus";

export default function ReviewPage() {
  const router = useRouter();
  const user = useCurrentUser();
  const kyb = useDemoData(() => getKyb(user.businessId), [user.businessId]);
  // Not started or not submitted yet → the form.
  const toForm = kyb === null || kyb?.status === "in_progress";

  useEffect(() => {
    if (toForm) router.replace("/onboarding");
  }, [toForm, router]);

  if (!kyb || toForm) return null;
  return (
    <ReviewStatus
      status={kyb.status}
      dueCount={kyb.dueFields.length}
      submittedAt={kyb.submittedAt}
      email={user.email}
      canEdit={user.permissions.includes("business.manage")}
    />
  );
}
