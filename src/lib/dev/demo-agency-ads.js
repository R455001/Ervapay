/**
 * Every client's campaigns for the agency's read-only views (UI-9).
 * Northwind's come from its Ads Manager data; the other clients' are split
 * from their monthly totals so the numbers match the clients list.
 * BE-5: one query over all synced campaigns of the agency's clients.
 */
import { CAMPAIGNS } from "./demo-ads";
import { CLIENTS } from "./demo-clients";

const NAMES = {
  veloce: [
    "Track Day Season Sale",
    "Helmet Launch Video",
    "Search: Racing Gloves",
    "Retarget Cart 7 Days",
    "Snap Story Promo",
    "Brand Search",
    "TikTok Spark Ads",
    "Winter Gear Catalog",
  ],
  aura: [
    "Living Room Lookbook",
    "Search: Linen Throws",
    "Pin Catalog Holiday",
    "Retarget Viewers 14 Days",
    "New Arrivals Carousel",
  ],
  solstice: [
    "Studio Headphones Launch",
    "Search: Monitor Speakers",
    "B2B Studios on LinkedIn",
    "Retarget Site Visitors",
    "Holiday Bundle Video",
    "Brand Search",
  ],
  orbit: ["Protein Starter Pack", "Search: Vegan Protein"],
};

/** Split `total` by `weights`; rounding goes to the last part so parts add up. */
function split(total, weights, decimals = 0) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const f = 10 ** decimals;
  const parts = weights.map((w) => Math.round(((total * w) / sum) * f) / f);
  parts[parts.length - 1] = Math.round((total - parts.slice(0, -1).reduce((a, b) => a + b, 0)) * f) / f;
  return parts;
}

const withRatios = (c) => ({
  ...c,
  cpa: c.results ? Math.round((c.spend / c.results) * 100) / 100 : null,
  roas: c.spend ? Math.round((c.revenue / c.spend) * 100) / 100 : null,
});

function forClient(client) {
  if (client.id === "northwind")
    return CAMPAIGNS.filter((k) => k.status !== "draft").map((k) =>
      withRatios({
        id: k.id,
        name: k.name,
        platform: k.platform,
        status: k.status,
        spend: k.spend,
        results: k.results,
        revenue: k.revenue,
      }),
    );
  const names = NAMES[client.id] ?? [];
  if (!names.length) return [];
  const weights = names.map((_, i) => names.length - i + 1);
  const spend = split(client.spendMonth, weights, 2);
  // Some campaigns convert better than others, so CPA differs per campaign.
  const results = split(
    client.ads.results,
    weights.map((w, i) => w * [1.18, 0.86, 1.04, 0.92, 1.1][i % 5]),
  );
  const revenue = split(
    client.ads.revenue,
    weights.map((w, i) => w * (i % 3 === 0 ? 1.15 : 0.95)),
    2,
  );
  return names.map((name, i) =>
    withRatios({
      id: `${client.id}-${i + 1}`,
      name,
      platform: client.platforms[i % client.platforms.length],
      status: i < client.ads.activeCampaigns ? "active" : "paused",
      spend: spend[i],
      results: results[i],
      revenue: revenue[i],
    }),
  );
}

/** Flat list: each campaign with its client. */
export const agencyCampaigns = () =>
  CLIENTS.filter((c) => c.status !== "invited").flatMap((client) =>
    forClient(client).map((k) => ({ ...k, clientId: client.id, clientName: client.name, client })),
  );
