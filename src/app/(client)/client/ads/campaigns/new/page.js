import { Suspense } from "react";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { APPROVAL_LIMIT, CAMPAIGNS, CREATIVES } from "@/lib/dev/demo-ads";
import { CLIENTS, DEMO_CLIENT_USER, NORTHWIND } from "@/lib/dev/demo-clients";
import Builder from "./_components/Builder";

export const metadata = { title: "New campaign" };

// BE-5: drafts saved through the ads API; publishing creates the campaign on the platform.
export default function NewCampaignPage() {
  const client = CLIENTS.find((c) => c.id === DEMO_CLIENT_USER.clientId);
  return (
    // useSearchParams (?draft=) inside → Suspense (Cache Components)
    <Suspense fallback={<PageSkeleton variant="list" />}>
      <Builder
        accounts={NORTHWIND.adAccounts}
        cards={NORTHWIND.cards}
        creatives={CREATIVES}
        existing={CAMPAIGNS.filter((c) => c.status === "draft")}
        wallet={client.wallet}
        credit={client.credit.limit - client.credit.used}
        agencyName={DEMO_CLIENT_USER.agency.name}
        isAdmin={DEMO_CLIENT_USER.role === "client_admin"}
        approvalLimit={APPROVAL_LIMIT}
      />
    </Suspense>
  );
}
