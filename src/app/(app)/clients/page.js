import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { AGENCY, CLIENTS } from "@/lib/dev/demo-clients";
import ClientsView from "./_components/ClientsView";

export const metadata = { title: "Clients" };

// BE-4: clients, wallets and scores come from the clients API.
export default function ClientsPage() {
  return (
    <DemoStates
      empty={<ClientsView initialClients={[]} agency={AGENCY} />}
      skeleton={<PageSkeleton variant="list" />}
      errorTitle="Your clients didn't load"
    >
      <ClientsView initialClients={CLIENTS} agency={AGENCY} />
    </DemoStates>
  );
}
