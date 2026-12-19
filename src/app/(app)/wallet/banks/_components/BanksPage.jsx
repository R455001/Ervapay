"use client";

import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { RequirePermission } from "@/components/layout/AppShell/SignedInShell";
import { listBanks, toUiBank } from "@/lib/demo/banks";
import { getFinancialAccount } from "@/lib/demo/wallet";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import BanksManager from "./BanksManager";

function Banks() {
  const user = useCurrentUser();
  const data = useDemoData(
    () => Promise.all([listBanks(user.businessId), getFinancialAccount(user.businessId)]),
    [user.businessId],
  );
  if (!data) return <PageSkeleton variant="list" />;
  const [banks, fa] = data;
  const props = { canManage: user.permissions.includes("business.manage"), walletOpen: Boolean(fa) };
  return (
    <DemoStates
      empty={<BanksManager {...props} banks={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Your banks didn't load"
    >
      <BanksManager {...props} banks={banks.map(toUiBank)} />
    </DemoStates>
  );
}

export default function BanksPage() {
  return (
    <RequirePermission permission="va.view">
      <Banks />
    </RequirePermission>
  );
}
