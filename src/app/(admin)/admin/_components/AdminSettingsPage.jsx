"use client";

import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import SecurityPage from "@/app/(app)/settings/_components/SecurityPage";
import { useCurrentUser } from "@/lib/demo/session";
import { ADMIN_ROLES, ADMIN_TEAM, PLANS } from "@/lib/dev/demo-admin";
import { CASHBACK_TIERS } from "@/lib/dev/demo-credit";
import AdminSettings from "./AdminSettings";

export default function AdminSettingsPage() {
  const user = useCurrentUser();
  return (
    <DemoStates skeleton={<PageSkeleton variant="list" />} errorTitle="Settings didn't load">
      <AdminSettings
        plans={PLANS}
        tiers={CASHBACK_TIERS}
        team={ADMIN_TEAM}
        roles={ADMIN_ROLES}
        me={user?.email}
        security={<SecurityPage />}
      />
    </DemoStates>
  );
}
