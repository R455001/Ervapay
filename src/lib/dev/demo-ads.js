/**
 * Demo Ads Manager data for the client Northwind Outdoor (UI-7).
 * Shapes follow what the ads API will return (BE-5). Children always add up
 * to their parent: spend, results and revenue are split from the campaign's
 * totals, so CPA / ROAS stay consistent at every level.
 */

/** Split `total` by `shares` (any scale); rounding goes to the last part. */
function split(total, shares, decimals = 0) {
  const sum = shares.reduce((a, b) => a + b, 0);
  const f = 10 ** decimals;
  const parts = shares.map((s) => Math.round(((total * s) / sum) * f) / f);
  parts[parts.length - 1] = Math.round((total - parts.slice(0, -1).reduce((a, b) => a + b, 0)) * f) / f;
  return parts;
}

const metrics = (spend, results, revenue) => ({
  spend,
  results,
  revenue,
  cpa: results ? Math.round((spend / results) * 100) / 100 : null,
  roas: spend ? Math.round((revenue / spend) * 100) / 100 : null,
});

/**
 * Seed: campaign totals + how they split into ad groups and ads.
 * groups[].share / ads[].share = share of spend; .q = result quality
 * (more results per dollar) and .r = revenue strength, relative.
 */
const SEED = [
  {
    id: "k1",
    name: "Black Friday Early Access",
    platform: "meta",
    objective: "sales",
    status: "active",
    budget: { type: "daily", amount: 300 },
    dates: { start: "Nov 10", end: "Dec 1" },
    spend: 6420,
    results: 452,
    roas: 3.1,
    groups: [
      {
        id: "k1g1",
        name: "High-Intent Purchasers",
        share: 2,
        q: 1.1,
        r: 1.08,
        budget: 200,
        ads: [
          { id: "k1a1", name: "Hero Jacket Video (1:1)", format: "video", creative: "c1", share: 5, q: 1.05, r: 1.1 },
          { id: "k1a2", name: "Lifestyle Carousel Winter", format: "carousel", creative: "c2", share: 4, q: 1, r: 1 },
          {
            id: "k1a3",
            name: "Story Banner Promo 20% Off",
            format: "image",
            creative: "c4",
            share: 1,
            q: 0.9,
            r: 0.9,
            status: "rejected",
            reason: "Rejected by Meta after your last edit: the headline breaks the capitalization policy.",
          },
        ],
      },
      {
        id: "k1g2",
        name: "Lookalike 1% Outdoor Enthusiasts",
        share: 1,
        q: 0.85,
        r: 0.85,
        budget: 100,
        ads: [
          { id: "k1a4", name: "Hero Jacket Video (9:16)", format: "video", creative: "c3", share: 3, q: 1, r: 1 },
          { id: "k1a5", name: "Packshot – Alpine Summit", format: "image", creative: "c5", share: 2, q: 1, r: 1 },
        ],
      },
    ],
  },
  {
    id: "k2",
    name: "Fall Apparel PMax",
    platform: "google",
    objective: "sales",
    status: "active",
    budget: { type: "daily", amount: 250 },
    dates: { start: "Oct 1", end: null },
    spend: 5180,
    results: 230,
    roas: 2.75,
    groups: [
      {
        id: "k2g1",
        name: "All products",
        share: 3,
        q: 1,
        r: 1.05,
        budget: 180,
        ads: [
          { id: "k2a1", name: "Responsive – Jackets", format: "image", creative: "c6", share: 3, q: 1, r: 1 },
          { id: "k2a2", name: "Responsive – Base layers", format: "image", creative: "c7", share: 2, q: 1, r: 1 },
        ],
      },
      {
        id: "k2g2",
        name: "Best sellers",
        share: 1,
        q: 1,
        r: 0.85,
        budget: 70,
        ads: [{ id: "k2a3", name: "Responsive – Best sellers", format: "image", creative: "c5", share: 1, q: 1, r: 1 }],
      },
    ],
  },
  {
    id: "k3",
    name: "Retargeting – High Intent Cart",
    platform: "meta",
    objective: "sales",
    status: "active",
    budget: { type: "daily", amount: 150 },
    dates: { start: "Nov 1", end: null },
    spend: 3890,
    results: 397,
    roas: 4.2,
    groups: [
      {
        id: "k3g1",
        name: "Cart abandoners – 7 days",
        share: 1,
        q: 1,
        r: 1,
        budget: 150,
        ads: [
          { id: "k3a1", name: "Dynamic catalog", format: "carousel", creative: "c2", share: 3, q: 1.1, r: 1.1 },
          { id: "k3a2", name: "Free shipping reminder", format: "image", creative: "c7", share: 1, q: 0.8, r: 0.8 },
        ],
      },
    ],
  },
  {
    id: "k4",
    name: "Search – Brand Protection",
    platform: "google",
    objective: "traffic",
    status: "active",
    budget: { type: "daily", amount: 50 },
    dates: { start: "Sep 1", end: null },
    spend: 1240,
    results: 203,
    roas: 2.1,
    groups: [
      {
        id: "k4g1",
        name: "Brand terms",
        share: 1,
        q: 1,
        r: 1,
        budget: 50,
        ads: [{ id: "k4a1", name: "Brand – Exact match", format: "text", creative: null, share: 1, q: 1, r: 1 }],
      },
    ],
  },
  {
    id: "k5",
    name: "Cold Prospecting – Lookalike",
    platform: "meta",
    objective: "sales",
    status: "paused",
    pausedBy: "Rule: Pause high CPA ad groups",
    budget: { type: "daily", amount: 150 },
    dates: { start: "Nov 3", end: null },
    spend: 1720,
    results: 45,
    roas: 1.45,
    groups: [
      {
        id: "k5g1",
        name: "Lookalike 3% – Apparel",
        share: 1,
        q: 1,
        r: 1,
        budget: 150,
        ads: [{ id: "k5a1", name: "Trailhead banner", format: "image", creative: "c6", share: 1, q: 1, r: 1 }],
      },
    ],
  },
  {
    id: "k6",
    name: "Winter Creator Spotlight",
    platform: "tiktok",
    objective: "awareness",
    status: "in_review",
    budget: { type: "daily", amount: 120 },
    dates: { start: "Nov 27", end: "Dec 20" },
    spend: 0,
    results: 0,
    roas: 0,
    groups: [
      {
        id: "k6g1",
        name: "US 18–34 outdoor",
        share: 1,
        q: 1,
        r: 1,
        budget: 120,
        ads: [{ id: "k6a1", name: "Storm Shell demo (9:16)", format: "video", creative: "c3", share: 1, q: 1, r: 1 }],
      },
    ],
  },
  {
    id: "k7",
    name: "Holiday Catalog Retargeting",
    platform: "meta",
    objective: "sales",
    status: "draft",
    budget: { type: "daily", amount: 500 },
    dates: { start: "Dec 1", end: "Dec 24" },
    spend: 0,
    results: 0,
    roas: 0,
    groups: [],
  },
];

function build(seed) {
  const revenue = Math.round(seed.spend * seed.roas * 100) / 100;
  const gSpend = split(
    seed.spend,
    seed.groups.map((g) => g.share),
    2,
  );
  const gResults = split(
    seed.results,
    seed.groups.map((g, i) => gSpend[i] * g.q),
  );
  const gRevenue = split(
    revenue,
    seed.groups.map((g, i) => gSpend[i] * g.r),
    2,
  );
  const groups = seed.groups.map((g, gi) => {
    const aSpend = split(
      gSpend[gi],
      g.ads.map((a) => a.share),
      2,
    );
    const aResults = split(
      gResults[gi],
      g.ads.map((a, i) => aSpend[i] * a.q),
    );
    const aRevenue = split(
      gRevenue[gi],
      g.ads.map((a, i) => aSpend[i] * a.r),
      2,
    );
    return {
      id: g.id,
      level: "group",
      name: g.name,
      status: seed.status === "active" || seed.status === "paused" ? seed.status : seed.status,
      budget: { type: "daily", amount: g.budget },
      ...metrics(gSpend[gi], gResults[gi], gRevenue[gi]),
      children: g.ads.map((a, ai) => ({
        id: a.id,
        level: "ad",
        name: a.name,
        format: a.format,
        creative: a.creative,
        status: a.status ?? (seed.status === "draft" ? "draft" : seed.status),
        reason: a.reason,
        ...metrics(aSpend[ai], aResults[ai], aRevenue[ai]),
      })),
    };
  });
  return {
    id: seed.id,
    level: "campaign",
    name: seed.name,
    platform: seed.platform,
    objective: seed.objective,
    status: seed.status,
    pausedBy: seed.pausedBy,
    budget: seed.budget,
    dates: seed.dates,
    ...metrics(seed.spend, seed.results, revenue),
    children: groups,
  };
}

export const CAMPAIGNS = SEED.map(build);

/** Flat campaign list (home, agency client detail). */
export const campaignSummaries = () =>
  CAMPAIGNS.filter((c) => c.spend > 0).map(({ id, name, platform, status, spend, cpa, roas }) => ({
    id,
    name,
    platform,
    status,
    spend,
    cpa,
    roas,
  }));

/** Budgets above this need a client admin's approval (client setting). */
export const APPROVAL_LIMIT = 5000;

/** Objectives per platform (names in the platform's own words, first = default). */
export const OBJECTIVES = [
  { id: "sales", label: "Sales", text: "Purchases, checkouts and catalog sales." },
  { id: "leads", label: "Leads", text: "Lead forms and sign-ups." },
  { id: "traffic", label: "Traffic", text: "Visits to your website or landing page." },
  { id: "awareness", label: "Awareness", text: "Reach and brand recall." },
  { id: "app", label: "App installs", text: "Downloads and first opens of your app." },
];

/** What a platform calls an ad group. */
export const AD_GROUP_NAME = {
  meta: "ad set",
  google: "ad group",
  tiktok: "ad group",
  pinterest: "ad group",
  linkedin: "campaign",
  snapchat: "ad squad",
};

// ---------- Creative library ----------
// tone: a placeholder gradient (no real photos in demo data).
export const CREATIVES = [
  {
    id: "c1",
    name: "Hero Jacket video",
    type: "video",
    w: 1080,
    h: 1080,
    sizeMb: 14.2,
    duration: 18,
    tone: 1,
    uploaded: "Nov 18",
  },
  { id: "c2", name: "Lifestyle winter set", type: "image", w: 1080, h: 1350, sizeMb: 2.1, tone: 2, uploaded: "Nov 16" },
  {
    id: "c3",
    name: "Storm Shell demo",
    type: "video",
    w: 1080,
    h: 1920,
    sizeMb: 28.4,
    duration: 30,
    tone: 3,
    uploaded: "Nov 15",
  },
  { id: "c4", name: "Story banner 20% off", type: "image", w: 1080, h: 1920, sizeMb: 1.4, tone: 4, uploaded: "Nov 14" },
  {
    id: "c5",
    name: "Alpine Summit packshot",
    type: "image",
    w: 1200,
    h: 1200,
    sizeMb: 2.8,
    tone: 1,
    uploaded: "Nov 9",
  },
  {
    id: "c6",
    name: "Trailhead collection banner",
    type: "image",
    w: 1920,
    h: 1080,
    sizeMb: 3.4,
    tone: 2,
    uploaded: "Nov 2",
  },
  {
    id: "c7",
    name: "Thermal base layer flatlay",
    type: "image",
    w: 1080,
    h: 1350,
    sizeMb: 2.1,
    tone: 3,
    uploaded: "Oct 28",
  },
  { id: "c8", name: "Gear checklist (small)", type: "image", w: 540, h: 960, sizeMb: 0.4, tone: 4, uploaded: "Oct 20" },
];
export const STORAGE = { usedGb: 1.2, totalGb: 5 };

// ---------- Rules ----------
export const RULES = [
  {
    id: "r1",
    name: "Pause high-CPA ad groups",
    on: true,
    metric: "cpa",
    op: "gt",
    value: 30,
    window: "3d",
    action: "pause",
    scope: "All active Meta and TikTok campaigns",
    lastRun: "2 h ago · 1 ad group paused",
  },
  {
    id: "r2",
    name: "Scale budget on high ROAS",
    on: true,
    metric: "roas",
    op: "gt",
    value: 3,
    window: "7d",
    action: "budget",
    change: 10,
    cap: 600,
    scope: "Black Friday Early Access, Fall Apparel PMax",
    lastRun: "1 h ago · budget raised on 2 campaigns",
  },
  {
    id: "r3",
    name: "Low wallet balance",
    on: true,
    metric: "wallet",
    op: "lt",
    value: 1000,
    window: "now",
    action: "alert",
    scope: "Northwind Outdoor wallet",
    lastRun: "15 min ago · balance $4,200.00, no alert",
  },
  {
    id: "r4",
    name: "Ad rejected",
    on: true,
    metric: "rejected",
    action: "alert",
    scope: "All connected ad accounts",
    lastRun: "3 h ago · alert sent for 1 Meta ad",
  },
  {
    id: "r5",
    name: "Card declined",
    on: false,
    metric: "declined",
    action: "alert",
    scope: "Cards •••• 4821 and •••• 9104",
    lastRun: "Not run yet",
  },
];

export const RULE_ACTIVITY = [
  {
    id: "ra1",
    when: "Today, 2:15 PM",
    rule: "Pause high-CPA ad groups",
    did: "Paused ad group “Lookalike 3% – Apparel”",
    undo: true,
  },
  {
    id: "ra2",
    when: "Today, 1:00 PM",
    rule: "Scale budget on high ROAS",
    did: "Raised “Black Friday Early Access” budget $275 → $300/day",
    undo: true,
  },
  {
    id: "ra3",
    when: "Yesterday, 6:40 PM",
    rule: "Ad rejected",
    did: "Alert sent: “Story Banner Promo 20% Off” rejected on Meta",
    undo: false,
  },
];

// ---------- Reports ----------
/** Demo delivery rates per platform: cost per 1,000 impressions and click rate. */
const RATES = {
  meta: { cpm: 12, ctr: 0.016 },
  google: { cpm: 20, ctr: 0.032 },
  tiktok: { cpm: 8, ctr: 0.011 },
  pinterest: { cpm: 6, ctr: 0.009 },
  linkedin: { cpm: 34, ctr: 0.006 },
  snapchat: { cpm: 7, ctr: 0.008 },
};

/** Delivery numbers for a spend on a platform. */
export function delivery(platform, spend) {
  const r = RATES[platform] ?? RATES.meta;
  const impressions = Math.round((spend / r.cpm) * 1000);
  return { impressions, clicks: Math.round(impressions * r.ctr) };
}

/** How the previous period compares (current = previous × (1 + change)). */
export const PREVIOUS_CHANGE = { spend: 0.124, impressions: 0.082, clicks: 0.105, results: 0.182, revenue: 0.21 };
