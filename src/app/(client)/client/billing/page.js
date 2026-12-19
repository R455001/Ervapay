import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import ClientBilling from "../_components/ClientBilling";

export const metadata = { title: "Billing" };

// BE-4: statements from the agency.
export default function ClientBillingPage() {
  const agency = DEMO_CLIENT_USER.agency.name;
  return (
    <DemoStates skeleton={<PageSkeleton variant="list" />} errorTitle="Your statements didn't load">
      <ClientBilling initialStatements={NORTHWIND.statements} feePercent={NORTHWIND.feePercent} agencyName={agency} />
    </DemoStates>
  );
}
