"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Menu from "@/components/ui/Menu/Menu";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import { IconBank, IconCard, IconDownload, IconPlus, IconSearch, IconStore, IconWallet } from "@/components/icons";
import { ClientMark, ClientStatus, PlatformMarks, ScoreChip } from "@/components/domain/clients/ClientBits";
import AllocateFundsDialog from "@/components/domain/clients/AllocateFundsDialog";
import InviteClientDialog from "@/components/domain/clients/InviteClientDialog";
import { formatMoney, formatPercent } from "@/lib/utils/format";
import { downloadCsv } from "@/lib/utils/csv";
import styles from "./clients.module.css";

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function ClientsView({ initialClients, agency: initialAgency }) {
  const router = useRouter();
  const [clients, setClients] = useState(initialClients);
  const [agency, setAgency] = useState(initialAgency);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [allocating, setAllocating] = useState(null);

  const count = (s) => clients.filter((c) => c.status === s).length;
  const shown = clients.filter((c) => {
    if (status !== "all" && c.status !== status) return false;
    const q = query.trim().toLowerCase();
    return !q || `${c.name} ${c.contact.name} ${c.contact.email}`.toLowerCase().includes(q);
  });
  const inWallets = clients.reduce((s, c) => s + c.wallet, 0);
  const spend = clients.reduce((s, c) => s + c.spendMonth, 0);
  const creditUsed = clients.reduce((s, c) => s + c.credit.used, 0);
  const creditLimit = clients.reduce((s, c) => s + c.credit.limit, 0);

  function allocate(client, { direction, amount }) {
    const move = direction === "add" ? amount : -amount;
    setClients((list) => list.map((c) => (c.id === client.id ? { ...c, wallet: c.wallet + move } : c)));
    setAgency((a) => ({ ...a, walletAvailable: a.walletAvailable - move }));
    setAllocating(null);
    toast.success(
      direction === "add" ? `${formatMoney(amount)} sent to ${client.name}` : `${formatMoney(amount)} taken back`,
      {
        description: "Both wallets are updated.",
      },
    );
  }

  function invite(v) {
    const opening = v.opening ?? 0;
    setClients((list) => [
      ...list,
      {
        id: slug(v.company),
        name: v.company.trim(),
        contact: { name: v.contactName.trim(), email: v.email },
        status: "invited",
        since: "Today",
        wallet: opening,
        lastFunded: opening ? "Today" : "—",
        cards: { active: 0, frozen: 0 },
        spendMonth: 0,
        spendChange: 0,
        platforms: [],
        score: null,
        credit: { limit: 0, used: 0 },
        autoReplenish: { on: false, below: 1000, topUpTo: 5000 },
      },
    ]);
    setAgency((a) => ({ ...a, walletAvailable: a.walletAvailable - opening }));
    setInviteOpen(false);
    toast.success("Invite sent", { description: `${v.email} can now set up ${v.company.trim()}.` });
  }

  function togglePause(c) {
    const paused = c.status !== "paused";
    setClients((list) => list.map((x) => (x.id === c.id ? { ...x, status: paused ? "paused" : "active" } : x)));
    toast.success(paused ? `${c.name} paused` : `${c.name} resumed`, {
      description: paused
        ? "Their cards are frozen and new campaigns can't publish."
        : "Cards and campaigns work again.",
    });
  }

  function exportCsv() {
    downloadCsv("bizzmoney-clients.csv", shown, [
      { header: "Client", value: (c) => c.name },
      { header: "Contact", value: (c) => c.contact.email },
      { header: "Status", value: (c) => c.status },
      { header: "Wallet", value: (c) => c.wallet.toFixed(2) },
      { header: "Spend this month", value: (c) => c.spendMonth.toFixed(2) },
      { header: "BizzScore", value: (c) => c.score ?? "" },
      { header: "Credit limit", value: (c) => c.credit.limit },
    ]);
  }

  const columns = [
    {
      key: "client",
      header: "Client",
      sortable: true,
      sortValue: (c) => c.name.toLowerCase(),
      render: (c) => (
        <span className={styles.client}>
          <ClientMark client={c} />
          <span className={styles.clientText}>
            <Link href={`/clients/${c.id}`} className={styles.clientName}>
              {c.name}
            </Link>
            <span className={styles.clientSub}>{c.contact.email}</span>
          </span>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (c) => <ClientStatus status={c.status} /> },
    {
      key: "wallet",
      header: "Wallet",
      align: "right",
      sortable: true,
      sortValue: (c) => c.wallet,
      render: (c) => <span className="bm_tabular">{formatMoney(c.wallet)}</span>,
    },
    {
      key: "cards",
      header: "Cards",
      render: (c) =>
        c.cards.frozen ? (
          <span className="bm_text_muted">{c.cards.frozen} frozen</span>
        ) : (
          <span className="bm_tabular">{c.cards.active ? `${c.cards.active} active` : "None yet"}</span>
        ),
    },
    {
      key: "spend",
      header: "Spend this month",
      align: "right",
      sortable: true,
      sortValue: (c) => c.spendMonth,
      render: (c) => (
        <span className={styles.spend}>
          <span className="bm_tabular">{formatMoney(c.spendMonth)}</span>
          {c.spendChange !== 0 && (
            <span className={`bm_tabular ${styles.change}`} data-down={c.spendChange < 0 || undefined}>
              {formatPercent(c.spendChange, { sign: true })}
            </span>
          )}
        </span>
      ),
    },
    { key: "platforms", header: "Ad platforms", render: (c) => <PlatformMarks ids={c.platforms} /> },
    {
      key: "score",
      header: "BizzScore",
      sortable: true,
      sortValue: (c) => c.score ?? 0,
      render: (c) => <ScoreChip score={c.score} />,
    },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (c) => (
        <Menu
          label={`Actions for ${c.name}`}
          items={[
            { label: "Allocate funds", onSelect: () => setAllocating(c) },
            { label: "View client", onSelect: () => router.push(`/clients/${c.id}`) },
            "separator",
            {
              label: c.status === "paused" ? "Resume client" : "Pause client",
              disabled: c.status === "invited",
              onSelect: () => togglePause(c),
            },
          ]}
        />
      ),
    },
  ];

  const allocatingClient = clients.find((c) => c.id === allocating?.id);

  const dialogs = (
    <>
      <InviteClientDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        clients={clients}
        agency={agency}
        onInvite={invite}
      />
      {allocatingClient && (
        <AllocateFundsDialog
          key={allocatingClient.id}
          open
          onOpenChange={(v) => !v && setAllocating(null)}
          client={allocatingClient}
          agency={agency}
          onAllocate={(v) => allocate(allocatingClient, v)}
        />
      )}
    </>
  );

  if (clients.length === 0)
    return (
      <>
        <EmptyState
          icon={IconStore}
          title="No clients yet"
          description="Invite the brands you manage. Each one gets a wallet, cards from you, and their own login to run campaigns."
        >
          <Button icon={<IconPlus size={18} />} onClick={() => setInviteOpen(true)}>
            Invite first client
          </Button>
        </EmptyState>
        {dialogs}
      </>
    );

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>Brands you manage. Give each one a wallet, cards and credit.</p>
        <Button icon={<IconPlus size={18} />} onClick={() => setInviteOpen(true)}>
          Invite client
        </Button>
      </div>

      <section className={styles.kpis} aria-label="Client totals">
        <StatCard
          label="Active clients"
          value={count("active")}
          icon={IconStore}
          note={`${count("invited")} invited`}
        />
        <StatCard label="In client wallets" value={formatMoney(inWallets)} icon={IconWallet} glow="info" />
        <StatCard label="Client card spend" value={formatMoney(spend)} icon={IconCard} note="This month" />
        <StatCard
          label="Credit in use"
          value={formatMoney(creditUsed)}
          icon={IconBank}
          glow="success"
          note={`of ${formatMoney(creditLimit, { decimals: 0 })} given`}
        />
      </section>

      <section className={`bm_glass ${styles.panel}`} aria-label="Clients">
        <div className={styles.toolbar}>
          <label className={styles.search}>
            <IconSearch size={18} className={styles.searchIcon} />
            <span className="bm_sr_only">Search clients</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client, contact or email…"
              className={styles.searchInput}
            />
          </label>
          <SegmentedControl
            label="Client status"
            value={status}
            onChange={(v) => v && setStatus(v)}
            options={[
              { value: "all", label: `All ${clients.length}` },
              { value: "active", label: `Active ${count("active")}` },
              { value: "invited", label: `Invited ${count("invited")}` },
              { value: "paused", label: `Paused ${count("paused")}` },
            ]}
          />
          <Button variant="secondary" icon={<IconDownload size={16} />} onClick={exportCsv} disabled={!shown.length}>
            Export CSV
          </Button>
        </div>
        <DataTable
          key={`${status}-${query}`}
          caption="Clients"
          columns={columns}
          rows={shown}
          pagination
          emptyMessage="No clients match these filters."
        />
      </section>
      {dialogs}
    </div>
  );
}
