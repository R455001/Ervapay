/**
 * TEMPORARY demo data for the Home and Wallet screens until the real APIs
 * exist (Phase 4). Shapes match what the API will return, so swapping to
 * TanStack Query later only changes where the data comes from.
 *
 * Amounts are numbers (USD); negative = money out.
 */

export const DASHBOARD = {
  kpis: {
    totalBalance: { value: 53000, change: 5.5 },
    cardSpend: { value: 12480.2, change: 2.1 },
    cashbackEarned: { value: 1284.5, change: 8.0 },
    activeCards: { value: 24, issuedThisWeek: 4 },
  },

  welcome: { pendingReview: 2, autoTopUpRemaining: 3200 },

  cashback: { rate: 1.5, tier: "Tier 2 plan", earned: 1284.5, cap: 2000, nextTier: "Next tier +0.25% at $75k" },

  spendByPlatform: [
    { id: "meta", label: "Meta Ads", amount: 5840 },
    { id: "google", label: "Google Ads", amount: 4120 },
    { id: "tiktok", label: "TikTok Ads", amount: 1620 },
    { id: "linkedin", label: "LinkedIn Ads", amount: 900 },
  ],

  // Monthly totals for the last 12 months
  spendOverview: {
    change: 5.5,
    months: [
      { month: "Jan", spend: 1200, deposits: 3800 },
      { month: "Feb", spend: 4800, deposits: 9500 },
      { month: "Mar", spend: 7600, deposits: 13800 },
      { month: "Apr", spend: 8200, deposits: 12400 },
      { month: "May", spend: 11200, deposits: 17200 },
      { month: "Jun", spend: 13600, deposits: 21600 },
      { month: "Jul", spend: 15200, deposits: 25800 },
      { month: "Aug", spend: 14250, deposits: 18400 },
      { month: "Sep", spend: 19800, deposits: 27600 },
      { month: "Oct", spend: 23400, deposits: 33800 },
      { month: "Nov", spend: 25200, deposits: 36200 },
      { month: "Dec", spend: 27400, deposits: 38900 },
    ],
  },

  cardsUtilization: {
    week: 42,
    days: [
      { day: "Mon", amount: 1530 },
      { day: "Tue", amount: 2040 },
      { day: "Wed", amount: 1290 },
      { day: "Thu", amount: 2450 },
      { day: "Fri", amount: 3200 },
      { day: "Sat", amount: 950 },
      { day: "Sun", amount: 680 },
    ],
    stats: { active: 24, frozen: 2, dailyBurn: 1245, successRate: 99.4 },
  },

  transactionsThisMonth: 30,
  transactions: [
    {
      id: "txn_1",
      merchant: "Meta Ads",
      detail: "Facebook Ads billing",
      kind: "ads",
      card: "4821",
      cardTeam: "Growth team",
      date: "Today",
      time: "2:45 PM",
      category: "Advertising",
      amount: -1420,
      status: "pending",
    },
    {
      id: "txn_2",
      merchant: "Google Workspace",
      detail: "Monthly plan",
      kind: "software",
      card: "3109",
      cardTeam: "Operations",
      date: "Today",
      time: "11:15 AM",
      category: "Software",
      amount: -280,
      status: "cleared",
    },
    {
      id: "txn_3",
      merchant: "Client wire deposit",
      detail: "Retainer inflow #8921",
      kind: "inflow",
      card: null,
      cardTeam: "Wire #ACH-8921",
      date: "Yesterday",
      time: "4:30 PM",
      category: "Inflow",
      amount: 15000,
      status: "cleared",
    },
    {
      id: "txn_4",
      merchant: "AWS",
      detail: "Cloud infrastructure",
      kind: "hosting",
      card: "9942",
      cardTeam: "Engineering",
      date: "Oct 24",
      time: "9:02 AM",
      category: "Hosting",
      amount: -840.5,
      status: "cleared",
    },
    {
      id: "txn_5",
      merchant: "Figma",
      detail: "Annual plan · 12 seats",
      kind: "software",
      card: "3109",
      cardTeam: "Design team",
      date: "Oct 23",
      time: "6:40 PM",
      category: "Software",
      amount: -150,
      status: "failed",
    },
  ],

  activity: [
    {
      id: "act_1",
      kind: "card",
      title: "Virtual card •••• 4912 issued",
      body: "By Alex Vance for the TikTok media buyer",
      time: "25m ago",
      fresh: true,
    },
    {
      id: "act_2",
      kind: "limit",
      title: "Spend limit raised",
      body: "Updated to $15,000 on the Meta master card",
      time: "2h ago",
    },
    {
      id: "act_3",
      kind: "transfer",
      title: "ACH transfer initiated",
      body: "+$10,000 from Business Checking •••• 6789",
      time: "5h ago",
    },
    { id: "act_4", kind: "team", title: "Team member invited", body: "Marcus Brody as Media Buyer", time: "Yesterday" },
  ],
};

export const WALLET = {
  balance: { available: 53000, changeThisWeek: 8.4 },
  pendingInflow: { amount: 2400, note: "Clearing in 1–2 business days" },
  reservedForCards: { amount: 8000, note: "Allocated to active ad spend" },
  netAssets: { amount: 63400, change: 14.2 },

  // Stripe test-mode numbers — never real account details in demo data.
  account: {
    holder: "Apex Growth Media LLC",
    bank: "Partner bank (Stripe Treasury)",
    routing: "110000000",
    number: "000123456789",
    type: "Checking",
    classification: "Commercial operating",
    transfers: "ACH · Wire",
  },

  settlementNotice:
    "ACH deposits started before 2:00 PM ET settle the next business day. Wire deposits are usually credited within 15 minutes during Federal Reserve hours.",

  liquidity: {
    reserveFloor: 15000,
    ranges: ["Today", "7D", "30D", "90D", "YTD"],
    // 30D — one point per day
    points: [
      31200, 31800, 32900, 33600, 35100, 36000, 37400, 38900, 40200, 41800, 43500, 45600, 47900, 50400, 52800, 55100,
      57300, 58400, 57200, 54100, 50300, 47600, 46900, 49800, 53600, 55400, 54700, 53900, 53300, 53000,
    ],
  },

  ledger: [
    {
      id: "led_1",
      kind: "inflow",
      title: "ACH inflow — Business Checking",
      meta: "Today, 10:14 AM · Acc •••• 6789",
      amount: 10000,
      status: "cleared",
    },
    {
      id: "led_2",
      kind: "outflow",
      title: "Wire outflow — Vendor payout",
      meta: "Yesterday, 3:20 PM · Wire",
      amount: -4500,
      status: "settled",
    },
    {
      id: "led_3",
      kind: "inflow",
      title: "Merchant settlement — Stripe",
      meta: "Oct 22 · Ad revenue",
      amount: 8240,
      status: "settled",
    },
    {
      id: "led_4",
      kind: "float",
      title: "Card float top-up",
      meta: "Oct 20 · Internal transfer",
      amount: 5000,
      status: "allocated",
    },
    {
      id: "led_5",
      kind: "inflow",
      title: "Wire deposit — Omni Brands",
      meta: "Oct 19 · Q4 retainer",
      amount: 25000,
      status: "cleared",
    },
  ],
};

/**
 * Liquidity series for a date range. Demo only: derived from the 30-day
 * points so every range looks plausible. Returns [{ label, balance }].
 */
export function liquiditySeries(range) {
  const days = WALLET.liquidity.points;
  const dayLabel = (i) => `Oct ${i + 1}`;
  const wave = (i, base) => Math.round(base + Math.sin(i / 3) * 4200 + i * 140);

  switch (range) {
    case "Today":
      return ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM"].map((label, i) => ({
        label,
        balance: 52600 + Math.round(Math.sin(i) * 500) + i * 50,
      }));
    case "7D":
      return days.slice(-7).map((balance, i) => ({ label: dayLabel(23 + i), balance }));
    case "90D":
      return [
        ...Array.from({ length: 12 }, (_, i) => ({ label: `Aug ${1 + i * 2}`, balance: wave(i, 26000) })),
        ...Array.from({ length: 15 }, (_, i) => ({ label: `Sep ${1 + i * 2}`, balance: wave(i + 12, 27500) })),
        ...days.filter((_, i) => i % 2 === 0).map((balance, i) => ({ label: dayLabel(i * 2), balance })),
      ];
    case "YTD":
      return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"].map((label, i) => ({
        label,
        balance: [18200, 21400, 24800, 23100, 27900, 30400, 29200, 31800, 33600, 53000][i],
      }));
    default:
      return days.map((balance, i) => ({ label: dayLabel(i), balance }));
  }
}

/**
 * Linked external banks (Stripe Financial Connections in BE-3b). Bank names are made up and only the
 * last 4 digits of account and routing numbers are kept — never full numbers.
 */
export const LINKED_BANKS = [
  {
    id: "bank_1",
    bank: "Northwind Bank",
    account: "Business checking",
    last4: "6789",
    routingLast4: "1000",
    rails: "ACH and wire",
    status: "connected",
    isDefault: true,
    lastSynced: "2 min ago",
  },
  {
    id: "bank_2",
    bank: "Harbor Trust",
    account: "Money market",
    last4: "4421",
    routingLast4: "0399",
    rails: "Wire",
    status: "connected",
    isDefault: false,
    lastSynced: "1 h ago",
  },
  {
    id: "bank_3",
    bank: "Summit Federal",
    account: "Operating reserve",
    last4: "9104",
    routingLast4: "1229",
    rails: "ACH",
    status: "connected",
    isDefault: false,
    lastSynced: "3 h ago",
  },
  {
    id: "bank_4",
    bank: "Crescent Credit Union",
    account: "Corporate deposit",
    last4: "8912",
    routingLast4: "8745",
    rails: "ACH",
    status: "needs_relogin",
    isDefault: false,
    lastSynced: "2 days ago",
    note: "The bank login expired 2 days ago. Reconnect to keep automatic transfers running.",
  },
];

/** Ways to add money, with limits and fees. */
export const FUNDING_METHODS = [
  {
    id: "ach",
    label: "ACH pull from linked bank",
    speed: "1–3 business days",
    arrival: "In 1–3 business days",
    feePercent: 0,
    min: 10,
    max: 25000,
    source: "bank",
  },
  {
    id: "wire",
    label: "Wire transfer",
    speed: "Same day",
    arrival: "Same day, once the wire arrives",
    feePercent: 0,
    min: 100,
    max: 250000,
    source: "wire",
  },
  {
    id: "card",
    label: "Card top-up",
    speed: "About 2 business days",
    arrival: "In about 2 business days",
    feePercent: 3,
    min: 10,
    max: 10000,
    source: "card",
  },
];

export const QUICK_AMOUNTS = [1000, 5000, 10000];

export const WITHDRAW = {
  min: 10,
  arrival: "Today by 5:00 PM ET",
  cutoffNotice:
    "Withdrawals can't be cancelled after 5 PM ET. Outgoing wires are sent while the Fedwire system is open.",
};

/* ===================== Cards (C6, C8) ===================== */

export const TEAM = [
  { id: "u1", name: "Alex Vance", team: "Growth" },
  { id: "u2", name: "Sarah Chen", team: "Marketing" },
  { id: "u3", name: "David Miller", team: "Engineering" },
  { id: "u4", name: "Marcus Brody", team: "Creative" },
  { id: "u5", name: "Elena Rostova", team: "Operations" },
];

/** color: a key of CARD_COLORS in components/domain/cards/CardFace */
export const CARDS = [
  {
    id: "card_4821",
    nickname: "Meta Ads – US",
    holderId: "u1",
    last4: "4821",
    exp: "09/27",
    color: "blue",
    status: "active",
    spent: 8450,
    limit: 10000,
    period: "month",
    categories: ["Advertising"],
    issued: "Mar 4",
    resetsIn: "3 days",
  },
  {
    id: "card_3109",
    nickname: "Google Ads Global",
    holderId: "u2",
    last4: "3109",
    exp: "11/28",
    color: "teal",
    status: "active",
    spent: 4120,
    limit: 5000,
    period: "month",
    categories: ["Advertising"],
    issued: "Jan 18",
    resetsIn: "3 days",
  },
  {
    id: "card_9942",
    nickname: "AWS Infrastructure",
    holderId: "u3",
    last4: "9942",
    exp: "04/26",
    color: "graphite",
    status: "active",
    spent: 840.5,
    limit: 2500,
    period: "month",
    categories: ["Hosting", "Software"],
    issued: "Feb 2",
    resetsIn: "3 days",
  },
  {
    id: "card_6120",
    nickname: "TikTok Media Buying",
    holderId: "u4",
    last4: "6120",
    exp: "01/29",
    color: "coral",
    status: "active",
    spent: 1620,
    limit: 3000,
    period: "month",
    categories: ["Advertising"],
    issued: "Aug 9",
    resetsIn: "3 days",
  },
  {
    id: "card_8841",
    nickname: "Travel & Offsite",
    holderId: "u5",
    last4: "8841",
    exp: "07/27",
    color: "ocean",
    status: "frozen",
    spent: 0,
    limit: 4000,
    period: "month",
    categories: ["Travel"],
    issued: "May 21",
    resetsIn: "3 days",
    frozenNote: "Frozen by Alex Vance",
  },
  {
    id: "card_5518",
    nickname: "Figma & Design Tools",
    holderId: "u1",
    last4: "5518",
    exp: "12/26",
    color: "violet",
    status: "active",
    spent: 150,
    limit: 500,
    period: "month",
    categories: ["Software"],
    issued: "Jun 3",
    resetsIn: "3 days",
  },
  {
    id: "card_2207",
    nickname: "Old Agency Card",
    holderId: "u2",
    last4: "2207",
    exp: "02/25",
    color: "graphite",
    status: "cancelled",
    spent: 0,
    limit: 2000,
    period: "month",
    categories: ["Any"],
    issued: "Feb 11",
    resetsIn: "—",
    cancelledNote: "Cancelled Sep 30",
  },
];

export const CARD_HISTORY = [
  { id: "h1", text: "Spend limit raised to $10,000 / month", by: "Alex Vance", time: "Oct 12" },
  { id: "h2", text: "Merchant category limited to Advertising", by: "Alex Vance", time: "Mar 4" },
  { id: "h3", text: "Card issued", by: "Alex Vance", time: "Mar 4" },
];

/* ===================== Transactions (C9) ===================== */

const tx = (id, daysAgo, date, time, merchant, detail, kind, card, category, amount, status, extra = {}) => ({
  id,
  daysAgo,
  date,
  time,
  merchant,
  detail,
  kind,
  card,
  category,
  amount,
  status,
  receipt: amount < 0 ? (status === "failed" ? "none" : (extra.receipt ?? "attached")) : "none",
  mcc:
    extra.mcc ??
    (kind === "ads"
      ? "7311 · Advertising services"
      : kind === "software"
        ? "5734 · Software"
        : kind === "hosting"
          ? "4816 · Computer network services"
          : kind === "travel"
            ? "3000 · Airlines"
            : "—"),
  rail: extra.rail ?? (amount > 0 ? "ACH credit" : "Visa card"),
  auth: amount < 0 ? `AUTH-${49102 + Number(id.replace(/\D/g, ""))}` : "—",
  memo: extra.memo ?? "",
});

export const TRANSACTIONS = [
  tx(
    "txn_01",
    0,
    "Today",
    "2:45 PM",
    "Meta Ads",
    "Facebook Ads billing",
    "ads",
    "4821",
    "Advertising",
    -1420,
    "pending",
    { memo: "Retargeting batch #4" },
  ),
  tx(
    "txn_02",
    0,
    "Today",
    "11:15 AM",
    "Google Workspace",
    "Monthly plan",
    "software",
    "3109",
    "Software",
    -280,
    "cleared",
  ),
  tx(
    "txn_03",
    1,
    "Yesterday",
    "4:30 PM",
    "Client wire deposit",
    "Retainer inflow #8921",
    "inflow",
    null,
    "Inflow",
    15000,
    "cleared",
    { rail: "Fedwire" },
  ),
  tx("txn_04", 2, "Oct 26", "3:20 PM", "AWS", "Cloud infrastructure", "hosting", "9942", "Hosting", -840.5, "cleared"),
  tx(
    "txn_05",
    3,
    "Oct 25",
    "1:40 PM",
    "Stripe payout",
    "Merchant settlement",
    "inflow",
    null,
    "Inflow",
    8240,
    "cleared",
    { rail: "ACH credit" },
  ),
  tx(
    "txn_06",
    3,
    "Oct 25",
    "9:15 AM",
    "TikTok Ads",
    "Video campaign Q4",
    "ads",
    "6120",
    "Advertising",
    -1620,
    "pending",
    { receipt: "missing" },
  ),
  tx(
    "txn_07",
    4,
    "Oct 24",
    "5:00 PM",
    "Delta Air Lines",
    "Client onsite flight",
    "travel",
    "8841",
    "Travel",
    -640,
    "failed",
    { memo: "Declined — card frozen" },
  ),
  tx(
    "txn_08",
    5,
    "Oct 23",
    "2:00 PM",
    "Figma",
    "Annual plan · 12 seats",
    "software",
    "5518",
    "Software",
    -150,
    "cleared",
  ),
  tx("txn_09", 6, "Oct 22", "10:05 AM", "Meta Ads", "Instagram boost", "ads", "4821", "Advertising", -850, "cleared"),
  tx("txn_10", 8, "Oct 20", "6:15 PM", "Meta Ads", "Audience network", "ads", "4821", "Advertising", -2100, "cleared"),
  tx(
    "txn_11",
    9,
    "Oct 19",
    "12:30 PM",
    "Wire deposit — Omni Brands",
    "Q4 retainer",
    "inflow",
    null,
    "Inflow",
    25000,
    "cleared",
    { rail: "Fedwire" },
  ),
  tx(
    "txn_12",
    10,
    "Oct 18",
    "9:30 AM",
    "Google Ads",
    "Search campaign",
    "ads",
    "3109",
    "Advertising",
    -1980,
    "cleared",
  ),
  tx("txn_13", 12, "Oct 16", "3:45 PM", "Notion", "Team plan", "software", "5518", "Software", -96, "cleared", {
    receipt: "missing",
  }),
  tx(
    "txn_14",
    14,
    "Oct 14",
    "11:00 AM",
    "Meta Ads",
    "Campaign retargeting",
    "ads",
    "4821",
    "Advertising",
    -980,
    "cleared",
  ),
  tx("txn_15", 16, "Oct 12", "8:20 PM", "Cloudflare", "Pro plan", "hosting", "9942", "Hosting", -25, "cleared"),
  tx("txn_16", 18, "Oct 10", "2:10 PM", "TikTok Ads", "Spark ads", "ads", "6120", "Advertising", -1340, "cleared"),
  tx(
    "txn_17",
    21,
    "Oct 7",
    "4:00 PM",
    "Refund — Google Ads",
    "Invalid click credit",
    "inflow",
    "3109",
    "Refund",
    320,
    "cleared",
    { rail: "Visa card refund" },
  ),
  tx("txn_18", 24, "Oct 4", "10:45 AM", "Meta Ads", "Conversion API", "ads", "4821", "Advertising", -1350, "cleared"),
  tx("txn_19", 27, "Oct 1", "9:00 AM", "Slack", "Pro plan", "software", "5518", "Software", -175, "cleared"),
  tx(
    "txn_20",
    33,
    "Sep 25",
    "1:15 PM",
    "Google Ads",
    "Display campaign",
    "ads",
    "3109",
    "Advertising",
    -2140,
    "cleared",
  ),
  tx("txn_21", 40, "Sep 18", "5:30 PM", "Hotel Marlowe", "Team offsite", "travel", "8841", "Travel", -1240, "cleared"),
  tx(
    "txn_22",
    46,
    "Sep 12",
    "11:50 AM",
    "AWS",
    "Cloud infrastructure",
    "hosting",
    "9942",
    "Hosting",
    -812.3,
    "cleared",
  ),
  tx(
    "txn_23",
    55,
    "Sep 3",
    "3:05 PM",
    "Refund — Delta Air Lines",
    "Cancelled flight",
    "inflow",
    "8841",
    "Refund",
    1130,
    "cleared",
    { rail: "Visa card refund" },
  ),
  tx(
    "txn_24",
    70,
    "Aug 19",
    "10:10 AM",
    "Client wire deposit",
    "Retainer inflow #8820",
    "inflow",
    null,
    "Inflow",
    19760,
    "cleared",
    { rail: "Fedwire" },
  ),
];

export const TRANSACTION_KPIS = {
  spent: { value: 34820, change: -3.2 },
  deposits: { value: 68000, change: 12.4 },
  refunds: { value: 1450, count: 3 },
  pending: { value: 2400, count: 2 },
};
