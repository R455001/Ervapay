import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CAMPAIGNS, RULE_ACTIVITY, RULES } from "@/lib/dev/demo-ads";
import Rules from "../_components/Rules";

export const metadata = { title: "Rules" };

// BE-5: rules run in an hourly Inngest job against synced results.
export default function RulesPage() {
  const names = CAMPAIGNS.filter((c) => c.status === "active").map((c) => c.name);
  return (
    <DemoStates
      empty={<Rules initialRules={[]} activity={[]} campaigns={names} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Your rules didn't load"
    >
      <Rules initialRules={RULES} activity={RULE_ACTIVITY} campaigns={names} />
    </DemoStates>
  );
}
