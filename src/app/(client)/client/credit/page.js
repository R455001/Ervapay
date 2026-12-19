import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CLIENTS, DEMO_CLIENT_USER } from "@/lib/dev/demo-clients";
import { NORTHWIND_CREDIT, SCORE_FACTORS, SCORE_HISTORY, SCORE_TIPS } from "@/lib/dev/demo-credit";
import ClientCredit from "./_components/ClientCredit";

export const metadata = { title: "Credit" };

// BE-6: score from the daily BizzScore job; credit from the agency's credit ledger.
export default function ClientCreditPage() {
  const client = CLIENTS.find((c) => c.id === DEMO_CLIENT_USER.clientId);
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Your credit didn't load">
      <ClientCredit
        client={client}
        credit={NORTHWIND_CREDIT}
        factors={SCORE_FACTORS}
        history={SCORE_HISTORY}
        tips={SCORE_TIPS}
        agencyName={DEMO_CLIENT_USER.agency.name}
      />
    </DemoStates>
  );
}
