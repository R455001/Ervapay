import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CLIENTS, DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import ClientWallet from "../_components/ClientWallet";

export const metadata = { title: "Wallet" };

// BE-4: the client's sub-wallet ledger.
export default function ClientWalletPage() {
  const client = CLIENTS.find((c) => c.id === DEMO_CLIENT_USER.clientId);
  const agency = DEMO_CLIENT_USER.agency.name;
  return (
    <DemoStates
      empty={<ClientWallet client={{ ...client, wallet: 0 }} agencyName={agency} ledger={[]} />}
      skeleton={<PageSkeleton variant="wallet" />}
      errorTitle="Your wallet didn't load"
    >
      <ClientWallet client={client} agencyName={agency} ledger={NORTHWIND.ledger} />
    </DemoStates>
  );
}
