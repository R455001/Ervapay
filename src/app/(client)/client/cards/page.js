import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import ClientCards from "../_components/ClientCards";

export const metadata = { title: "Cards" };

// BE-3/BE-4: cards issued to this client.
export default function ClientCardsPage() {
  const u = DEMO_CLIENT_USER;
  return (
    <DemoStates
      empty={<ClientCards initialCards={[]} adAccounts={[]} agencyName={u.agency.name} holder={u.businessName} />}
      skeleton={<PageSkeleton variant="cards" />}
      errorTitle="Your cards didn't load"
    >
      <ClientCards
        initialCards={NORTHWIND.cards}
        adAccounts={NORTHWIND.adAccounts}
        agencyName={u.agency.name}
        holder={u.businessName}
      />
    </DemoStates>
  );
}
