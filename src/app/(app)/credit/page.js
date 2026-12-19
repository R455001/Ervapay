import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { AGENCY } from "@/lib/dev/demo-clients";
import { CREDIT_POLICY, REPAID_THIS_MONTH, creditRows } from "@/lib/dev/demo-credit";
import AgencyCredit from "./_components/AgencyCredit";

export const metadata = { title: "Credit" };

// BE-6: limits, repayments and the agency's credit rules from the credit ledger.
export default function AgencyCreditPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Client credit didn't load">
      <AgencyCredit
        initialRows={creditRows()}
        initialPolicy={CREDIT_POLICY}
        walletAvailable={AGENCY.walletAvailable}
        repaidThisMonth={REPAID_THIS_MONTH}
      />
    </DemoStates>
  );
}
