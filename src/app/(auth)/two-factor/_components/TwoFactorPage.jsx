"use client";

import { useClientReady } from "@/lib/hooks/useClientReady";
import { homePath, isAdminUser, isClientUser } from "@/lib/auth/nav";
import { useCurrentUser } from "@/lib/demo/session";
import TwoFactorSetup from "./TwoFactorSetup";

/** 2FA setup for the demo user; "back" goes to their own settings. */
export default function TwoFactorPage() {
  const ready = useClientReady();
  const user = useCurrentUser();
  if (!ready || !user) return null;
  const settings = isClientUser(user)
    ? "/client/settings"
    : isAdminUser(user)
      ? "/admin/settings"
      : "/settings/security";
  return <TwoFactorSetup enabled={user.twoFactorEnabled} backHref={settings} homeHref={homePath(user)} />;
}
