"use client";

import EmptyState from "@/components/data/EmptyState/EmptyState";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import Button from "@/components/ui/Button/Button";
import AddFundsDialog from "@/components/domain/funding/AddFundsDialog";
import WithdrawDialog from "@/components/domain/funding/WithdrawDialog";
import { IconArrowUpRight, IconPlus, IconWallet } from "@/components/icons";
import { RequirePermission } from "@/components/layout/AppShell/SignedInShell";
import { listTransfers } from "@/lib/demo/transfers";
import { useCurrentUser, useDemoData } from "@/lib/demo/session";
import TransferHistory from "./TransferHistory";
import styles from "../page.module.css";

function Actions({ user }) {
  return (
    <>
      {user.permissions.includes("va.fund") && (
        <AddFundsDialog trigger={<Button icon={<IconPlus size={18} />}>Add funds</Button>} />
      )}
      {user.permissions.includes("va.withdraw") && (
        <WithdrawDialog
          trigger={
            <Button variant="secondary" icon={<IconArrowUpRight size={18} />}>
              Withdraw
            </Button>
          }
        />
      )}
    </>
  );
}

function Funding() {
  const user = useCurrentUser();
  const transfers = useDemoData(() => listTransfers(user.businessId), [user.businessId]);
  if (!transfers) return <PageSkeleton variant="list" />;
  if (!transfers.length)
    return (
      <EmptyState
        icon={IconWallet}
        title="Move money in or out"
        description="Pull money from a linked bank by ACH, send a wire to your account details, or withdraw to a linked bank. Your transfers show here."
      >
        <Actions user={user} />
      </EmptyState>
    );
  return (
    <div className={styles.page}>
      <div className={styles.actions}>
        <Actions user={user} />
      </div>
      <TransferHistory transfers={transfers} />
    </div>
  );
}

export default function FundingPage() {
  return (
    <RequirePermission permission="va.view">
      <Funding />
    </RequirePermission>
  );
}
