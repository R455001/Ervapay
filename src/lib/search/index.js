/**
 * What the global search (⌘K) can find, per kind of user.
 * Demo: built from the demo data in the browser. BE-7: a search API that
 * returns the same shape, scoped to what the signed-in user may see.
 *   { id, group, label, sub?, href, keywords? }
 */
import { isAdminUser, isBusinessUser, isClientUser, navForUser } from "@/lib/auth/nav";
import { TRANSACTIONS } from "@/lib/dev/demo-data";
import { CLIENTS, NORTHWIND } from "@/lib/dev/demo-clients";
import { CAMPAIGNS } from "@/lib/dev/demo-ads";
import { ADMIN_CLIENTS, AGENCIES, KYB_QUEUE } from "@/lib/dev/demo-admin";
import { platformById } from "@/lib/ads/platforms";

function pages(user) {
  return navForUser(user).flatMap((item) =>
    item.children
      ? item.children.map((c) => ({
          id: `p-${c.id}`,
          group: "Pages",
          label: `${item.label} · ${c.label}`,
          href: c.href,
        }))
      : [{ id: `p-${item.id}`, group: "Pages", label: item.label, href: item.href }],
  );
}

function agencyIndex(user) {
  const merchants = [...new Set(TRANSACTIONS.map((t) => t.merchant))];
  return [
    ...pages(user),
    // A normal business has no clients.
    ...(isBusinessUser(user) ? [] : CLIENTS).map((c) => ({
      id: `c-${c.id}`,
      group: "Clients",
      label: c.name,
      sub: c.contact.name,
      href: `/clients/${c.id}`,
      keywords: c.contact.email,
    })),
    // Cards are real since BE-3c; search finds them once search runs on the server.
    ...merchants.map((m) => ({
      id: `t-${m}`,
      group: "Transactions",
      label: m,
      sub: `${TRANSACTIONS.filter((t) => t.merchant === m).length} transactions`,
      href: `/transactions?q=${encodeURIComponent(m)}`,
    })),
  ];
}

function clientIndex(user) {
  return [
    ...pages(user),
    ...CAMPAIGNS.map((k) => ({
      id: `k-${k.id}`,
      group: "Campaigns",
      label: k.name,
      sub: platformById(k.platform).label,
      href: k.status === "draft" ? `/client/ads/campaigns/new?draft=${k.id}` : "/client/ads/campaigns",
    })),
    ...NORTHWIND.cards.map((c) => ({
      id: `cc-${c.id}`,
      group: "Cards",
      label: c.nickname,
      sub: `•••• ${c.last4}`,
      href: "/client/cards",
      keywords: c.last4,
    })),
  ];
}

function adminIndex(user) {
  return [
    ...pages(user),
    ...AGENCIES.map((a) => ({
      id: `a-${a.id}`,
      group: "Agencies",
      label: a.name,
      sub: a.owner,
      href: `/admin/agencies/${a.id}`,
    })),
    ...KYB_QUEUE.map((k) => ({
      id: `kyb-${k.id}`,
      group: "KYB applications",
      label: k.agency,
      sub: `Waiting ${k.waitHours} h`,
      href: "/admin/kyb",
      keywords: k.id,
    })),
    ...ADMIN_CLIENTS.map((c) => ({
      id: `ac-${c.id}`,
      group: "Clients",
      label: c.name,
      sub: c.agency,
      href: `/admin/agencies/${c.agencyId}`,
      keywords: c.email,
    })),
  ];
}

export function searchIndex(user) {
  return isClientUser(user) ? clientIndex(user) : isAdminUser(user) ? adminIndex(user) : agencyIndex(user);
}

/** Matches every word of the query against label, sub and keywords. Pages first when the query is empty. */
export function search(index, query, limit = 8) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return index.filter((i) => i.group === "Pages").slice(0, limit);
  return index
    .filter((i) => {
      const hay = `${i.label} ${i.sub ?? ""} ${i.keywords ?? ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    })
    .slice(0, limit * 2);
}
