import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { PAYMENTS } from "@/lib/dev/demo-admin";
import Payments from "../_components/Payments";

export const metadata = { title: "Payments" };

// BE-6: wallet movements from the ledger; retry re-sends the bank debit.
export default function AdminPaymentsPage() {
  return (
    <DemoStates
      empty={<Payments initialPayments={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Payments didn't load"
    >
      <Payments initialPayments={PAYMENTS} />
    </DemoStates>
  );
}
