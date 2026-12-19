import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import ClientTeam from "../_components/ClientTeam";

export const metadata = { title: "Team" };

// BE-4: client users. Only client admins see this page (nav + server guard).
export default function ClientTeamPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="list" />} errorTitle="Your team didn't load">
      <ClientTeam initialMembers={NORTHWIND.team} currentUserEmail={DEMO_CLIENT_USER.email} />
    </DemoStates>
  );
}
