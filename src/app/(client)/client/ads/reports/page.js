import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CAMPAIGNS } from "@/lib/dev/demo-ads";
import { NORTHWIND_DAILY } from "@/lib/dev/demo-clients";
import Reports from "../_components/Reports";

export const metadata = { title: "Reports" };

// BE-5: report numbers from each platform's insights API, stored daily.
export default function ReportsPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Your reports didn't load">
      <Reports campaigns={CAMPAIGNS} daily={NORTHWIND_DAILY} />
    </DemoStates>
  );
}
