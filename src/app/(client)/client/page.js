import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CLIENTS, DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import ClientHome from "./_components/ClientHome";

export const metadata = { title: "Home" };

// BE-4: the client's wallet, cards, credit and campaigns from the API.
export default function ClientHomePage() {
  const client = CLIENTS.find((c) => c.id === DEMO_CLIENT_USER.clientId);
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Your home page didn't load">
      <ClientHome user={DEMO_CLIENT_USER} client={client} detail={NORTHWIND} />
    </DemoStates>
  );
}
