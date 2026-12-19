"use client";

import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import Button from "@/components/ui/Button/Button";
import { IconShieldCheck, IconTransactions, IconWallet } from "@/components/icons";
import { RequirePermission } from "@/components/layout/AppShell/SignedInShell";
import { getKyb } from "@/lib/demo/kyb";
import { getWallet } from "@/lib/demo/wallet";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import AccountDetails from "./AccountDetails";
import ActivityLedger from "./ActivityLedger";
import BalanceHero from "./BalanceHero";
import LiquidityPanel from "./LiquidityPanel";
import styles from "../page.module.css";

/** No wallet yet: it opens automatically once KYB is verified. */
function NoWallet({ kyb }) {
  if (kyb?.status === "verified")
    return (
      <EmptyState
        icon={IconWallet}
        title="Your account is opening"
        description="Your business is verified. We're opening your wallet with our banking partner — this usually takes a few minutes."
      />
    );
  const submitted = kyb && kyb.status !== "in_progress";
  return (
    <EmptyState
      icon={IconShieldCheck}
      title="Verify your business to open your wallet"
      description="Our banking partner needs to verify your business before you can hold money or issue cards."
    >
      <Button href={submitted ? "/onboarding/review" : "/onboarding"}>
        {submitted ? "Check verification status" : "Start verification"}
      </Button>
    </EmptyState>
  );
}

function Wallet() {
  const user = useCurrentUser();
  const data = useDemoData(
    async () => ({ w: await getWallet(user.businessId), kyb: await getKyb(user.businessId) }),
    [user.businessId],
  );
  if (!data) return <PageSkeleton variant="wallet" />;
  const { w, kyb } = data;
  if (!w) return <NoWallet kyb={kyb} />;

  return (
    <div className={styles.page}>
      <BalanceHero
        balance={w.balance}
        pendingInflow={{
          amount: w.pendingInflow.amount,
          note: w.pendingInflow.amount ? "Clearing in 1–2 business days" : "Nothing on the way",
        }}
        reservedForCards={{
          amount: w.reservedForCards.amount,
          note: w.reservedForCards.activeCards
            ? `Held for pending payments on ${w.reservedForCards.activeCards} active card${w.reservedForCards.activeCards === 1 ? "" : "s"}`
            : "No cards issued yet",
        }}
        netAssets={w.netAssets}
      />
      <AccountDetails account={w.account} ready={w.ready} />
      {w.activity.length ? (
        <div className={styles.split}>
          <LiquidityPanel series={w.series} />
          <ActivityLedger entries={w.activity} />
        </div>
      ) : (
        <EmptyState
          icon={IconTransactions}
          title="No money movement yet"
          description="Send an ACH or wire to the account above. Deposits and withdrawals show here."
        />
      )}
    </div>
  );
}

export default function WalletPage() {
  return (
    <RequirePermission permission="va.view">
      <Wallet />
    </RequirePermission>
  );
}
