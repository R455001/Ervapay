import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { AGENCIES } from "@/lib/dev/demo-admin";
import { AgenciesList } from "../_components/Agencies";

export const metadata = { title: "Agencies" };

// BE-6: agencies with wallet, spend and status from the admin APIs.
export default function AgenciesPage() {
  return (
    <DemoStates
      empty={<AgenciesList initialAgencies={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Agencies didn't load"
    >
      <AgenciesList initialAgencies={AGENCIES} />
    </DemoStates>
  );
}
