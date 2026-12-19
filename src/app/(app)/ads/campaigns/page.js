import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { agencyCampaigns } from "@/lib/dev/demo-agency-ads";
import AgencyCampaigns from "../_components/AgencyCampaigns";

export const metadata = { title: "Campaigns" };

// BE-5: every synced campaign of the agency's clients (read-only).
export default function AgencyCampaignsPage() {
  return (
    <DemoStates
      empty={<AgencyCampaigns campaigns={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Campaigns didn't load"
    >
      <AgencyCampaigns campaigns={agencyCampaigns()} />
    </DemoStates>
  );
}
