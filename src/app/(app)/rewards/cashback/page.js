import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CLIENTS } from "@/lib/dev/demo-clients";
import { CASHBACK_TIERS, cashbackHistory } from "@/lib/dev/demo-credit";
import Cashback from "../_components/Cashback";

export const metadata = { title: "Cashback" };

// BE-6: cashback from settled card spend; redemptions through the ledger.
export default function CashbackPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Cashback didn't load">
      <Cashback
        history={cashbackHistory()}
        tiers={CASHBACK_TIERS}
        clients={CLIENTS.filter((c) => c.status === "active").map(({ id, name }) => ({ id, name }))}
      />
    </DemoStates>
  );
}
