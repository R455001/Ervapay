import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { ACTIVITY, AGENCIES, NEEDS_ACTION, PLATFORM_DAILY } from "@/lib/dev/demo-admin";
import AdminOverview from "./_components/AdminOverview";

export const metadata = { title: "Admin overview" };

// BE-6: platform totals, daily spend and the action queue from the admin APIs.
export default function AdminHomePage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="The overview didn't load">
      <AdminOverview agencies={AGENCIES} daily={PLATFORM_DAILY} needsAction={NEEDS_ACTION} activity={ACTIVITY} />
    </DemoStates>
  );
}
