import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { agencyCampaigns } from "@/lib/dev/demo-agency-ads";
import AgencyReports from "../_components/AgencyReports";

export const metadata = { title: "Ad reports" };

// BE-5: aggregated from every client's synced ad results.
export default function AgencyReportsPage() {
  return (
    <DemoStates
      empty={<AgencyReports campaigns={[]} />}
      skeleton={<PageSkeleton variant="dashboard" />}
      errorTitle="Reports didn't load"
    >
      <AgencyReports campaigns={agencyCampaigns()} />
    </DemoStates>
  );
}
