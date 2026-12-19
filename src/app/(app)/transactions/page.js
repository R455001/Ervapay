import { Suspense } from "react";
import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CARDS, TEAM, TRANSACTION_KPIS, TRANSACTIONS } from "@/lib/dev/demo-data";
import TransactionsView from "./_components/TransactionsView";

export const metadata = { title: "Transactions" };

// Phase BE-3: server-side filters + pagination through the ledger API.
export default function TransactionsPage() {
  // ?card= / ?q= are read in the browser → Suspense (Cache Components).
  return (
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <DemoStates
        empty={<TransactionsView rows={[]} kpis={TRANSACTION_KPIS} cards={[]} team={TEAM} />}
        skeleton={<PageSkeleton variant="list" />}
        errorTitle="Transactions didn't load"
      >
        <TransactionsView rows={TRANSACTIONS} kpis={TRANSACTION_KPIS} cards={CARDS} team={TEAM} />
      </DemoStates>
    </Suspense>
  );
}
