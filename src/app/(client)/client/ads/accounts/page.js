import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import AdAccounts from "../_components/AdAccounts";

export const metadata = { title: "Ad accounts" };

// BE-5: connections come from each platform's API (OAuth tokens kept server-side).
export default function AdAccountsPage() {
  const agency = DEMO_CLIENT_USER.agency.name;
  return (
    <DemoStates
      empty={<AdAccounts initialAccounts={[]} cards={NORTHWIND.cards} agencyName={agency} />}
      skeleton={<PageSkeleton variant="cards" />}
      errorTitle="Your ad accounts didn't load"
    >
      <AdAccounts initialAccounts={NORTHWIND.adAccounts} cards={NORTHWIND.cards} agencyName={agency} />
    </DemoStates>
  );
}
