import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { CAMPAIGNS } from "@/lib/dev/demo-ads";
import { CLIENTS, NORTHWIND } from "@/lib/dev/demo-clients";
import AdsOverview from "./_components/AdsOverview";

export const metadata = { title: "Ads overview" };

/** Per-client ad numbers. Northwind's come from its campaigns; the rest from their summaries. */
function clientRows() {
  return CLIENTS.filter((c) => c.status !== "invited")
    .map((c) => {
      if (c.id !== "northwind") return { ...c, spend: c.spendMonth, ...c.ads };
      const live = CAMPAIGNS.filter((k) => k.spend > 0);
      return {
        ...c,
        spend: c.spendMonth,
        activeCampaigns: CAMPAIGNS.filter((k) => k.status === "active").length,
        results: live.reduce((s, k) => s + k.results, 0),
        revenue: live.reduce((s, k) => s + k.revenue, 0),
      };
    })
    .sort((a, b) => b.spend - a.spend);
}

/** What the agency should look at, worked out from the data. */
function attention() {
  const items = [];
  for (const c of CAMPAIGNS)
    for (const g of c.children)
      for (const a of g.children)
        if (a.status === "rejected")
          items.push({
            id: a.id,
            clientId: "northwind",
            clientName: "Northwind Outdoor",
            kind: "rejected",
            title: `“${a.name}” on ${c.name}`,
            text: a.reason,
          });
  for (const acc of NORTHWIND.adAccounts)
    if (acc.status === "needs_login")
      items.push({
        id: acc.id,
        clientId: "northwind",
        clientName: "Northwind Outdoor",
        kind: "login",
        title: `${acc.name} stopped syncing`,
        text: "Their sign-in expired. Spend and results aren't updating.",
      });
  for (const card of NORTHWIND.cards)
    if (card.spent / card.limit >= 0.8)
      items.push({
        id: card.id,
        clientId: "northwind",
        clientName: "Northwind Outdoor",
        kind: "limit",
        title: `${card.nickname} •••• ${card.last4} at ${Math.round((card.spent / card.limit) * 100)}%`,
        text: `Resets in ${card.resetsIn}. Ads on it stop if it reaches the limit.`,
      });
  for (const c of CLIENTS.filter((x) => x.status === "paused"))
    items.push({
      id: c.id,
      clientId: c.id,
      clientName: c.name,
      kind: "paused",
      title: "Cards frozen, campaigns can't publish",
      text: "Resume them from the client's page.",
    });
  return items;
}

// BE-5 / BE-4: aggregated from every client's synced ad results.
export default function AgencyAdsPage() {
  return (
    <DemoStates skeleton={<PageSkeleton variant="dashboard" />} errorTitle="Ads overview didn't load">
      <AdsOverview rows={clientRows()} attention={attention()} />
    </DemoStates>
  );
}
