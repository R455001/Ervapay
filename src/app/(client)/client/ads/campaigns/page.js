import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CAMPAIGNS } from "@/lib/dev/demo-ads";
import Campaigns from "../_components/Campaigns";

export const metadata = { title: "Campaigns" };

// BE-5: campaigns, ad groups and ads synced from each platform.
export default function CampaignsPage() {
  return (
    <DemoStates
      empty={<Campaigns initialCampaigns={[]} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Your campaigns didn't load"
    >
      <Campaigns initialCampaigns={CAMPAIGNS} />
    </DemoStates>
  );
}
