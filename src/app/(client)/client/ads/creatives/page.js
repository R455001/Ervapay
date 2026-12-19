import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CAMPAIGNS, CREATIVES, STORAGE } from "@/lib/dev/demo-ads";
import CreativeLibrary from "../_components/CreativeLibrary";

export const metadata = { title: "Creatives" };

// BE-5: creatives in S3; usage from the ads that reference them.
export default function CreativesPage() {
  return (
    <DemoStates
      empty={<CreativeLibrary initialCreatives={[]} campaigns={[]} storage={{ usedGb: 0, totalGb: STORAGE.totalGb }} />}
      skeleton={<PageSkeleton variant="cards" />}
      errorTitle="Your creatives didn't load"
    >
      <CreativeLibrary initialCreatives={CREATIVES} campaigns={CAMPAIGNS} storage={STORAGE} />
    </DemoStates>
  );
}
