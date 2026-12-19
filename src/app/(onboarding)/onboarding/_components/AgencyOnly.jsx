"use client";

import { useEffect } from "react";
import { useClientReady } from "@/lib/hooks/useClientReady";
import { isWorkspaceUser } from "@/lib/auth/nav";
import { DEFAULT_USER_FOR_AREA, useCurrentUser, useDemoSession } from "@/lib/demo/session";

/** KYB is the agency's or business's: a client or staff demo user is switched to the agency admin. */
export default function AgencyOnly({ fallback = null, children }) {
  const ready = useClientReady();
  const user = useCurrentUser();
  const setUserId = useDemoSession((s) => s.setUserId);
  const wrong = ready && !isWorkspaceUser(user);
  useEffect(() => {
    if (wrong) setUserId(DEFAULT_USER_FOR_AREA.agency);
  }, [wrong, setUserId]);
  if (!ready || wrong) return fallback;
  return children;
}
