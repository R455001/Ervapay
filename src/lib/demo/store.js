import { DEMO_ADMIN_EMAIL, DEMO_AGENCY_EMAIL, DEMO_CLIENT_EMAIL } from "@/lib/dev/demo-auth";

/**
 * In-memory demo data — this branch has no backend (no database, auth server
 * or Stripe). The demo actions (./actions) change it so the UI behaves like the real
 * app; it lives in the browser and resets on a full page reload.
 *
 * Money is in cents here (like the real ledger); the mock services return
 * dollars to the UI, exactly as the real services did.
 */

const DAY = 864e5;
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 36e5);

function seedUsers() {
  return [
    {
      id: "u_alex",
      email: DEMO_AGENCY_EMAIL,
      name: "Alex Vance",
      title: "Founder",
      kind: "agency",
      role: "admin",
      businessId: "apex",
      twoFactorEnabled: false,
    },
    {
      id: "u_sarah",
      email: "sarah@apexgrowth.example",
      name: "Sarah Chen",
      title: "Marketing",
      kind: "agency",
      role: "sub_admin",
      businessId: "apex",
      twoFactorEnabled: false,
    },
    {
      id: "u_omar",
      email: "omar@apexgrowth.example",
      name: "Omar Diaz",
      title: "Media buying",
      kind: "agency",
      role: "ad_manager",
      businessId: "apex",
      twoFactorEnabled: false,
    },
    {
      id: "u_maya",
      email: "maya@apexgrowth.example",
      name: "Maya Patel",
      title: "Finance lead",
      kind: "agency",
      role: "finance",
      businessId: "apex",
      twoFactorEnabled: false,
    },
    {
      id: "u_clara",
      email: DEMO_CLIENT_EMAIL,
      name: "Clara Jensen",
      title: "Marketing Director",
      kind: "client",
      role: "client_admin",
      businessId: "northwind",
      twoFactorEnabled: false,
    },
    {
      id: "u_ben",
      email: "ben@northwind.example",
      name: "Ben Okafor",
      title: "Campaign manager",
      kind: "client",
      role: "client_member",
      businessId: "northwind",
      twoFactorEnabled: false,
    },
    {
      id: "u_priya",
      email: DEMO_ADMIN_EMAIL,
      name: "Priya Raman",
      kind: "admin",
      role: "super_admin",
      businessId: null,
      twoFactorEnabled: false,
    },
  ];
}

/** 90 days of balance history ending at `end` cents — a plausible curve. */
function history(endCents) {
  const out = [];
  for (let i = 89; i >= 0; i--) {
    // Wiggles fade out towards today, so the last weeks trend up.
    const wave = (Math.sin(i / 6) * 0.06 + Math.cos(i / 17) * 0.05) * Math.min(1, i / 20);
    out.push(Math.round(endCents * (0.62 + (89 - i) / 89 / 2.6 + wave)));
  }
  out[out.length - 1] = endCents;
  return out;
}

function seedApex() {
  const cash = 5_300_000;
  return {
    id: "apex",
    name: "Apex Growth Media",
    kind: "agency",
    kyb: { status: "verified", submittedAt: ago(40), dueFields: [] },
    wallet: {
      cash,
      inboundPending: 240_000,
      history: history(cash),
      account: { bank: "Partner bank", routing: "110000000", number: "000123456789" },
      activity: [
        {
          id: "act_1",
          amount: 1_000_000,
          flowType: "inbound_transfer",
          description: "ACH from Northwind Bank •••• 6789",
          at: ago(0, 3),
          status: "posted",
        },
        {
          id: "act_2",
          amount: -450_000,
          flowType: "outbound_transfer",
          description: "Withdrawal to Harbor Trust •••• 4421",
          at: ago(1, 5),
          status: "posted",
        },
        {
          id: "act_3",
          amount: -84_050,
          flowType: "issuing_authorization",
          description: "AWS Infrastructure •••• 9942",
          at: ago(2, 2),
          status: "posted",
        },
        {
          id: "act_4",
          amount: 2_500_000,
          flowType: "received_credit",
          description: "Wire from Omni Brands · Q4 retainer",
          at: ago(5),
          status: "posted",
        },
        {
          id: "act_5",
          amount: 240_000,
          flowType: "inbound_transfer",
          description: "ACH from Northwind Bank •••• 6789",
          at: ago(0, 1),
          status: "open",
          transferId: "tr_1",
        },
      ],
    },
    banks: [
      {
        id: "bank_1",
        bankName: "Northwind Bank",
        accountType: "checking",
        last4: "6789",
        routingLast4: "1000",
        status: "active",
        isDefault: true,
        createdAt: ago(60),
      },
      {
        id: "bank_2",
        bankName: "Harbor Trust",
        accountType: "savings",
        last4: "4421",
        routingLast4: "0399",
        status: "active",
        isDefault: false,
        createdAt: ago(30),
      },
      {
        id: "bank_3",
        bankName: "Summit Federal",
        accountType: "checking",
        last4: "9104",
        routingLast4: "1229",
        status: "verifying",
        isDefault: false,
        createdAt: ago(1),
      },
    ],
    transfers: [
      {
        id: "tr_1",
        demoHold: true,
        direction: "in",
        amount: 240_000,
        status: "processing",
        note: null,
        failureReason: null,
        expectedArrival: new Date(Date.now() + DAY),
        createdAt: ago(0, 1),
        bankId: "bank_1",
      },
      {
        id: "tr_2",
        direction: "in",
        amount: 1_000_000,
        status: "completed",
        note: null,
        failureReason: null,
        expectedArrival: ago(0, 3),
        createdAt: ago(2),
        bankId: "bank_1",
      },
      {
        id: "tr_3",
        direction: "out",
        amount: 450_000,
        status: "completed",
        note: "Vendor payout",
        failureReason: null,
        expectedArrival: ago(1, 5),
        createdAt: ago(1, 8),
        bankId: "bank_2",
      },
      {
        id: "tr_4",
        direction: "in",
        amount: 300_000,
        status: "failed",
        note: null,
        failureReason: "The bank returned this transfer (insufficient funds).",
        expectedArrival: null,
        createdAt: ago(9),
        bankId: "bank_1",
      },
    ],
    cardholders: ["u_alex", "u_sarah"],
    cards: [
      card(
        "c_4821",
        "Meta Ads – US",
        "u_alex",
        "4821",
        "09/29",
        "blue",
        "active",
        1_000_000,
        "month",
        ["Advertising"],
        40,
      ),
      card(
        "c_3109",
        "Google Ads Global",
        "u_sarah",
        "3109",
        "11/29",
        "teal",
        "active",
        500_000,
        "month",
        ["Advertising"],
        25,
      ),
      card(
        "c_9942",
        "AWS Infrastructure",
        "u_alex",
        "9942",
        "04/29",
        "graphite",
        "active",
        250_000,
        "month",
        ["Hosting", "Software"],
        20,
      ),
      card(
        "c_8841",
        "Travel & Offsite",
        "u_sarah",
        "8841",
        "07/29",
        "ocean",
        "frozen",
        400_000,
        "month",
        ["Travel"],
        15,
      ),
      card("c_6120", "TikTok Ads", "u_omar", null, null, "coral", "pending", 300_000, "month", ["Advertising"], 1),
      card(
        "c_2207",
        "Old Agency Card",
        "u_sarah",
        "2207",
        "02/27",
        "violet",
        "cancelled",
        200_000,
        "lifetime",
        ["Any"],
        80,
      ),
    ],
    payments: [
      pay("c_4821", "Meta Ads", "advertising_services", 703_000, "cleared", 3),
      pay("c_4821", "Meta Ads", "advertising_services", 142_000, "pending", 0),
      pay("c_4821", "Meta Ads", "advertising_services", 6_000_000, "declined", 1, "spending_controls"),
      pay("c_3109", "Google Ads", "advertising_services", 412_000, "cleared", 4),
      pay("c_9942", "Amazon Web Services", "computer_network_services", 84_050, "cleared", 2),
    ],
    events: [],
  };
}

let seq = 0;
function card(id, nickname, holderId, last4, exp, color, status, limit, period, categories, daysAgo) {
  return { id, nickname, holderId, last4, exp, color, status, limit, period, categories, issuedAt: ago(daysAgo) };
}
function pay(cardId, merchant, category, amount, status, daysAgo, declineReason = null) {
  seq += 1;
  return { id: `pay_${seq}`, cardId, merchant, category, amount, status, declineReason, at: ago(daysAgo, seq) };
}

function seedEvents(apex) {
  for (const c of apex.cards) {
    apex.events.push({ id: `ev_${c.id}_1`, cardId: c.id, text: "Card issued", by: "Alex Vance", at: c.issuedAt });
    if (c.status === "frozen")
      apex.events.push({ id: `ev_${c.id}_2`, cardId: c.id, text: "Card frozen", by: "Alex Vance", at: ago(3) });
    if (c.status === "cancelled")
      apex.events.push({ id: `ev_${c.id}_2`, cardId: c.id, text: "Card cancelled", by: "Alex Vance", at: ago(20) });
    if (c.status === "pending")
      apex.events.push({
        id: `ev_${c.id}_2`,
        cardId: c.id,
        text: "Waiting for Omar Diaz to accept the cardholder terms",
        by: "BizzMoney",
        at: c.issuedAt,
      });
  }
}

/**
 * A second, small agency with fixed numbers — the e2e money specs sign in as
 * Wendy, so the main demo agency (Apex) can change freely.
 *   available $30,500.00 · pending inflow $2,400.00 · 4 activity rows (1 outflow)
 *   banks: Test Bank ••6789 (default) · Test Credit Union ••4321 · Test Savings Bank ••1111 (verifying)
 *   transfers: 1 withdrawal ($4,500, completed) · 1 Add funds ($2,400, processing)
 *   team: Wendy Walsh (admin, cardholder) · Omar Diaz (ad manager, hasn't accepted the cardholder terms)
 *   cards: Meta Ads – US (active, $8,450 of $10,000 this month) · Google Ads Global (frozen) ·
 *          Old Pinterest (cancelled) · TikTok Ads (Omar's, waiting for him)
 */
export const WALSH_USERS = [
  {
    id: "u_wendy",
    email: "wendy@walshmedia.example",
    name: "Wendy Walsh",
    kind: "agency",
    role: "admin",
    businessId: "walsh",
    twoFactorEnabled: false,
  },
  {
    id: "u_omar_walsh",
    email: "omar@walshmedia.example",
    name: "Omar Diaz",
    title: "Media buying",
    kind: "agency",
    role: "ad_manager",
    businessId: "walsh",
    twoFactorEnabled: false,
  },
];

function seedWalsh() {
  // [flow, cents, days ago, status, description] → activity + a ledger-like daily balance.
  const moves = [
    ["received_credit", 2_500_000, 40, "posted", "Omni Brands | Q4 retainer"],
    ["received_credit", 1_000_000, 3, "posted", "Klarity Ads | Wire deposit"],
    ["outbound_transfer", -450_000, 1, "posted", "To Business checking ••6789"],
    ["inbound_transfer", 240_000, 0, "open", "From Business checking ••6789"],
  ];
  const posted = moves.filter((m) => m[3] === "posted");
  const history = Array.from({ length: 90 }, (_, i) =>
    posted.filter(([, , days]) => days >= 89 - i).reduce((sum, [, cents]) => sum + cents, 0),
  );
  const paidAt = new Date(Date.now() - 60_000);
  const walshCard = (id, holderId, nickname, color, status, last4, limit) => ({
    id,
    nickname,
    holderId,
    last4,
    exp: last4 ? "09/29" : null,
    color,
    status,
    limit: limit * 100,
    period: "month",
    categories: ["Advertising"],
    issuedAt: ago(30),
  });
  const cards = [
    walshCard("cw_1", "u_wendy", "Meta Ads – US", "blue", "active", "4821", 10_000),
    walshCard("cw_2", "u_wendy", "Google Ads Global", "teal", "frozen", "3109", 5_000),
    walshCard("cw_3", "u_wendy", "Old Pinterest", "graphite", "cancelled", "7710", 2_000),
    walshCard("cw_4", "u_omar_walsh", "TikTok Ads", "violet", "pending", null, 3_000),
  ];
  return {
    id: "walsh",
    name: "Walsh Media Lab",
    kind: "agency",
    kyb: { status: "verified", submittedAt: ago(45), dueFields: [] },
    wallet: {
      cash: 3_050_000,
      inboundPending: 240_000,
      history,
      account: { bank: "Test Bank", routing: "110000000", number: "000000006789" },
      activity: moves.map(([flowType, amount, days, status, description], i) => ({
        id: `wact_${i + 1}`,
        amount,
        flowType,
        description,
        at: new Date(Date.now() - days * DAY - 60_000),
        status,
        ...(status === "open" ? { transferId: "wtr_2" } : {}),
      })),
    },
    banks: [
      {
        id: "wbank_1",
        bankName: "Test Bank",
        accountType: "checking",
        last4: "6789",
        routingLast4: "0000",
        status: "active",
        isDefault: true,
        createdAt: ago(50),
      },
      {
        id: "wbank_2",
        bankName: "Test Credit Union",
        accountType: "savings",
        last4: "4321",
        routingLast4: "0000",
        status: "active",
        isDefault: false,
        createdAt: ago(40),
      },
      {
        id: "wbank_3",
        bankName: "Test Savings Bank",
        accountType: "checking",
        last4: "1111",
        routingLast4: "0000",
        status: "verifying",
        isDefault: false,
        createdAt: ago(2),
      },
    ],
    transfers: [
      {
        id: "wtr_1",
        direction: "out",
        amount: 450_000,
        status: "completed",
        note: null,
        failureReason: null,
        expectedArrival: ago(-1),
        createdAt: new Date(Date.now() - DAY - 60_000),
        bankId: "wbank_1",
      },
      {
        id: "wtr_2",
        demoHold: true,
        direction: "in",
        amount: 240_000,
        status: "processing",
        note: null,
        failureReason: null,
        expectedArrival: ago(-2),
        createdAt: new Date(Date.now() - 60_000),
        bankId: "wbank_1",
      },
    ],
    cardholders: ["u_wendy"],
    cards,
    payments: [
      {
        id: "wpay_1",
        cardId: "cw_1",
        merchant: "Meta Ads",
        category: "advertising_services",
        amount: 703_000,
        status: "cleared",
        declineReason: null,
        at: paidAt,
      },
      {
        id: "wpay_2",
        cardId: "cw_1",
        merchant: "Meta Ads",
        category: "advertising_services",
        amount: 142_000,
        status: "pending",
        declineReason: null,
        at: paidAt,
      },
      {
        id: "wpay_3",
        cardId: "cw_1",
        merchant: "Meta Ads",
        category: "advertising_services",
        amount: 6_000_000,
        status: "declined",
        declineReason: "spending_controls",
        at: paidAt,
      },
    ],
    events: cards.map((c) => ({
      id: `wev_${c.id}`,
      cardId: c.id,
      text: "Card issued",
      by: "Wendy Walsh",
      at: c.issuedAt,
    })),
  };
}

/**
 * A normal **business** (not an agency): its own wallet, cards and team, no
 * clients. Same numbers as Apex so every money screen has data.
 *   team: Nina Brooks (admin) · Leo Park (sub admin) · Ivy Chen (finance) · Raj Mehta (ad manager)
 */
const BRIGHTLINE_IDS = { u_alex: "u_nina", u_sarah: "u_leo", u_maya: "u_ivy", u_omar: "u_raj" };
const BRIGHTLINE_NAMES = { "Alex Vance": "Nina Brooks", "Sarah Chen": "Leo Park", "Omar Diaz": "Raj Mehta" };

export const BRIGHTLINE_USERS = [
  ["u_nina", "nina", "Nina Brooks", "Founder", "admin"],
  ["u_leo", "leo", "Leo Park", "Operations", "sub_admin"],
  ["u_ivy", "ivy", "Ivy Chen", "Finance lead", "finance"],
  ["u_raj", "raj", "Raj Mehta", "Performance marketing", "ad_manager"],
].map(([id, mail, name, title, role]) => ({
  id,
  email: `${mail}@brightlinegoods.example`,
  name,
  title,
  kind: "business",
  role,
  businessId: "brightline",
  twoFactorEnabled: false,
}));

function seedBrightline() {
  const b = seedApex();
  seedEvents(b);
  const id = (x) => BRIGHTLINE_IDS[x] ?? x;
  const names = (text) => Object.entries(BRIGHTLINE_NAMES).reduce((t, [from, to]) => t.replaceAll(from, to), text);
  return {
    ...b,
    id: "brightline",
    name: "Brightline Goods Co.",
    kind: "business",
    wallet: { ...b.wallet, account: { ...b.wallet.account, number: "000987654321" } },
    cardholders: b.cardholders.map(id),
    cards: b.cards.map((c) => ({ ...c, id: `b${c.id}`, holderId: id(c.holderId) })),
    payments: b.payments.map((p) => ({ ...p, id: `b${p.id}`, cardId: `b${p.cardId}` })),
    events: b.events.map((e) => ({
      ...e,
      id: `b${e.id}`,
      cardId: `b${e.cardId}`,
      text: names(e.text),
      by: names(e.by),
    })),
  };
}

function seed() {
  const apex = seedApex();
  seedEvents(apex);
  return {
    users: [...seedUsers(), ...BRIGHTLINE_USERS, ...WALSH_USERS.map((u) => ({ ...u }))],
    businesses: {
      apex,
      brightline: seedBrightline(),
      walsh: seedWalsh(),
      northwind: {
        id: "northwind",
        name: "Northwind Outdoor",
        kind: "client",
        agency: { id: "apex", name: apex.name, monogram: "AG" },
      },
    },
    /** Signed-in devices per user (Settings → Security). */
    devices: {},
  };
}

const KEY = Symbol.for("bizzmoney.demo.store");
export function store() {
  globalThis[KEY] ??= seed();
  return globalThis[KEY];
}

export const newId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
