import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CREDIT_BY_AGENCY, LATE_REPAYMENTS } from "@/lib/dev/demo-admin";
import AdminCredit from "../_components/AdminCredit";

export const metadata = { title: "Credit" };

// BE-6: credit ledger totals per agency and late repayments.
export default function AdminCreditPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Credit didn't load">
      <AdminCredit agencies={CREDIT_BY_AGENCY} late={LATE_REPAYMENTS} />
    </DemoStates>
  );
}
