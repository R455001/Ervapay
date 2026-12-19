"use client";

import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import Menu from "@/components/ui/Menu/Menu";
import Tabs from "@/components/ui/Tabs/Tabs";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import SpendResultChart from "@/components/data/charts/SpendResultChart";
import IssueCardDialog from "@/components/domain/cards/IssueCardDialog";
import AllocateFundsDialog from "@/components/domain/clients/AllocateFundsDialog";
import AutoReplenishCard from "@/components/domain/clients/AutoReplenishCard";
import { ClientMark, ClientStatus } from "@/components/domain/clients/ClientBits";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBank,
  IconCard,
  IconPlus,
  IconShieldCheck,
  IconTrendUp,
  IconWallet,
} from "@/components/icons";
import { platformById } from "@/lib/ads/platforms";
import { scoreBand } from "@/lib/credit/score";
import { formatMoney } from "@/lib/utils/format";
import styles from "./client-detail.module.css";

function LimitBar({ spent, limit }) {
  const used = limit ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  return (
    <span
      className={styles.track}
      data-high={used >= 90 || undefined}
      role="meter"
      aria-label={`${used}% of limit used`}
      aria-valuenow={used}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${used}%` }} />
    </span>
  );
}

const ACCOUNT_STATUS = {
  connected: <StatusBadge status="active" />,
  needs_login: (
    <Badge tone="warning" dot>
      Needs re-login
    </Badge>
  ),
};

export default function ClientDetail({ client: initialClient, detail, agency: initialAgency }) {
  const [client, setClient] = useState(initialClient);
  const [agency, setAgency] = useState(initialAgency);
  const [cards, setCards] = useState(detail.cards);
  const [allocateOpen, setAllocateOpen] = useState(false);

  const band = client.score != null ? scoreBand(client.score) : null;
  const people = [{ id: `${client.id}-contact`, name: client.contact.name, team: client.name }];

  function allocate({ direction, amount }) {
    const move = direction === "add" ? amount : -amount;
    setClient((c) => ({ ...c, wallet: c.wallet + move, lastFunded: direction === "add" ? "Today" : c.lastFunded }));
    setAgency((a) => ({ ...a, walletAvailable: a.walletAvailable - move }));
    setAllocateOpen(false);
    toast.success(
      direction === "add" ? `${formatMoney(amount)} sent to ${client.name}` : `${formatMoney(amount)} taken back`,
    );
  }

  function togglePause() {
    const paused = client.status !== "paused";
    setClient((c) => ({ ...c, status: paused ? "paused" : "active" }));
    toast.success(paused ? `${client.name} paused` : `${client.name} resumed`);
  }

  const accountColumns = [
    {
      key: "account",
      header: "Platform & account",
      render: (a) => (
        <span className={styles.account}>
          <PlatformLogo id={a.platform} size={32} />
          <span className={styles.stack}>
            <strong>{platformById(a.platform)?.label}</strong>
            <span className={styles.sub}>{a.name}</span>
          </span>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (a) => ACCOUNT_STATUS[a.status] },
    {
      key: "card",
      header: "Payment card",
      render: (a) => <span className="bm_tabular">•••• {a.card}</span>,
    },
    { key: "synced", header: "Last sync", align: "right", render: (a) => a.synced },
  ];

  const campaignColumns = [
    {
      key: "name",
      header: "Campaign",
      render: (k) => (
        <span className={styles.stack}>
          <strong>{k.name}</strong>
          <span className={styles.sub}>{platformById(k.platform)?.label}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (k) =>
        k.status === "active" ? (
          <StatusBadge status="active" />
        ) : (
          <Badge tone="neutral" dot>
            Paused
          </Badge>
        ),
    },
    {
      key: "spend",
      header: "Spend",
      align: "right",
      render: (k) => <span className="bm_tabular">{formatMoney(k.spend)}</span>,
    },
    {
      key: "cpa",
      header: "CPA",
      align: "right",
      render: (k) => <span className="bm_tabular">{formatMoney(k.cpa)}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      render: (k) => <span className="bm_tabular">{k.roas.toFixed(2)}×</span>,
    },
  ];

  const cardColumns = [
    {
      key: "card",
      header: "Card",
      render: (c) => (
        <span className={styles.stack}>
          <strong>{c.nickname}</strong>
          <span className={`bm_tabular ${styles.sub}`}>•••• {c.last4}</span>
        </span>
      ),
    },
    {
      key: "spent",
      header: "Spent this month",
      render: (c) => (
        <span className={styles.limit}>
          <span className="bm_tabular">
            {formatMoney(c.spent, { decimals: 0 })}{" "}
            <span className="bm_text_muted">/ {formatMoney(c.limit, { decimals: 0 })}</span>
          </span>
          <LimitBar spent={c.spent} limit={c.limit} />
        </span>
      ),
    },
    { key: "resets", header: "Resets", render: (c) => `in ${c.resetsIn}` },
    { key: "status", header: "Status", align: "right", render: (c) => <StatusBadge status={c.status} /> },
  ];

  const statementColumns = [
    { key: "month", header: "Month", render: (s) => <strong>{s.month}</strong> },
    {
      key: "spend",
      header: "Card spend",
      align: "right",
      render: (s) => <span className="bm_tabular">{formatMoney(s.spend)}</span>,
    },
    {
      key: "fee",
      header: "Your fee",
      align: "right",
      render: (s) => <span className="bm_tabular">{formatMoney(s.fee)}</span>,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (s) => <strong className="bm_tabular">{formatMoney(s.total)}</strong>,
    },
    { key: "status", header: "Status", align: "right", render: () => <StatusBadge status="completed" /> },
  ];

  const issueCard = (
    <IssueCardDialog
      team={people.map((p) => ({ ...p, isCardholder: true }))}
      ready
      // Demo until BE-4 (cards for clients): adds the card to this page only.
      submit={async (values) => {
        await new Promise((r) => setTimeout(r, 500));
        const last4 = String(1000 + Math.floor(Math.random() * 9000));
        setCards((list) => [
          {
            id: `card_${last4}`,
            nickname: values.nickname.trim(),
            last4,
            status: "active",
            spent: 0,
            limit: values.limit,
            resetsIn: "30 days",
          },
          ...list,
        ]);
        setClient((c) => ({ ...c, cards: { ...c.cards, active: c.cards.active + 1 } }));
        return { ok: true, live: true, last4 };
      }}
      trigger={
        <Button variant="secondary" icon={<IconCard size={16} />} disabled={client.status === "paused"}>
          Issue card
        </Button>
      }
    />
  );

  const overview = (
    <div className={styles.overview}>
      <Panel title="Spend and results" description="Last 30 days, all platforms" className={styles.chartPanel}>
        {detail.daily.length ? (
          <>
            <SpendResultChart data={detail.daily} label={`${client.name} daily ad spend and ROAS, last 30 days`} />
            <dl className={styles.totals}>
              <div>
                <dt>30-day spend</dt>
                <dd className="bm_tabular">{formatMoney(detail.totals.spend)}</dd>
              </div>
              <div>
                <dt>Revenue from ads</dt>
                <dd className="bm_tabular">{formatMoney(detail.totals.revenue)}</dd>
              </div>
              <div>
                <dt>ROAS</dt>
                <dd className="bm_tabular">{detail.totals.roas.toFixed(2)}×</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className={styles.empty}>No ad spend yet. Results show here once the client&apos;s campaigns run.</p>
        )}
      </Panel>

      <div className={styles.side}>
        <Panel title="Cards issued" meta={<Badge>{cards.length}</Badge>}>
          {cards.length ? (
            <ul className={styles.cardList}>
              {cards.slice(0, 3).map((c) => (
                <li key={c.id} className={styles.cardItem}>
                  <span className={styles.cardHead}>
                    <strong>{c.nickname}</strong>
                    <span className="bm_tabular bm_text_muted">•••• {c.last4}</span>
                  </span>
                  <span className={`bm_tabular ${styles.cardSpend}`}>
                    {formatMoney(c.spent, { decimals: 0 })}{" "}
                    <span className="bm_text_muted">/ {formatMoney(c.limit, { decimals: 0 })}</span>
                  </span>
                  <LimitBar spent={c.spent} limit={c.limit} />
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>No cards yet.</p>
          )}
        </Panel>
        <AutoReplenishCard
          key={client.id}
          client={client}
          onSave={(autoReplenish) => setClient((c) => ({ ...c, autoReplenish }))}
        />
      </div>

      <Panel title="Wallet activity" className={styles.activity}>
        {detail.activity.length ? (
          <ul className={styles.activityList}>
            {detail.activity.map((a) => (
              <li key={a.id} className={styles.activityItem}>
                <span className={styles.activityIcon} data-in={a.amount > 0 || undefined} aria-hidden>
                  {a.amount > 0 ? <IconArrowDownLeft size={16} /> : <IconArrowUpRight size={16} />}
                </span>
                <span className={styles.stack}>
                  <strong>{a.title}</strong>
                  <span className={styles.sub}>{a.meta}</span>
                </span>
                <span className={`bm_tabular ${styles.activityAmount}`} data-in={a.amount > 0 || undefined}>
                  {formatMoney(a.amount, { sign: true })}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>No wallet activity yet.</p>
        )}
      </Panel>
    </div>
  );

  const readOnlyNote = (text) => <Callout>{text}</Callout>;

  return (
    <div className={styles.page}>
      <nav aria-label="Back" className={styles.back}>
        <Link href="/clients">← All clients</Link>
      </nav>

      <header className={`bm_glass ${styles.header}`}>
        <ClientMark client={client} size="lg" />
        <div className={styles.headerText}>
          <h1 className={styles.name}>
            {client.name} <ClientStatus status={client.status} />
          </h1>
          <p className={styles.sub}>
            {client.contact.name} · {client.contact.email} · Client since {client.since}
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button icon={<IconPlus size={16} />} onClick={() => setAllocateOpen(true)}>
            Allocate funds
          </Button>
          {issueCard}
          <Menu
            label={`More actions for ${client.name}`}
            items={[
              {
                label: client.status === "paused" ? "Resume client" : "Pause client",
                disabled: client.status === "invited",
                onSelect: togglePause,
              },
              {
                label: "Resend invite",
                disabled: client.status !== "invited",
                onSelect: () => toast.success("Invite sent again"),
              },
            ]}
          />
        </div>
      </header>

      {client.status === "paused" && (
        <Callout tone="warning">
          {client.name} is paused: their cards are frozen and campaigns can&apos;t publish. Resume them from the ⋯ menu.
        </Callout>
      )}

      <section className={styles.stats} aria-label="Client numbers">
        <StatCard
          label="Wallet balance"
          value={formatMoney(client.wallet)}
          icon={IconWallet}
          note={`Last funded ${client.lastFunded}`}
        />
        <StatCard
          label="Spend this month"
          value={formatMoney(client.spendMonth)}
          icon={IconTrendUp}
          glow="info"
          trend={client.spendChange ? { value: client.spendChange, label: "vs last month" } : undefined}
          note={client.spendChange ? undefined : "No spend yet"}
        />
        <StatCard
          label="Credit used"
          value={formatMoney(client.credit.used)}
          icon={IconBank}
          note={
            client.credit.limit ? `of ${formatMoney(client.credit.limit, { decimals: 0 })} limit` : "No credit given"
          }
        />
        <StatCard
          label="BizzScore"
          value={client.score ?? "—"}
          icon={IconShieldCheck}
          glow="success"
          note={band ? `${band.label} · limit set by you` : "Needs 30 days of spend"}
        />
      </section>

      <Tabs
        label="Client sections"
        tabs={[
          { value: "overview", label: "Overview", content: overview },
          {
            value: "cards",
            label: "Cards",
            count: cards.length,
            content: (
              <Panel title="Cards for this client" actions={issueCard}>
                <DataTable caption="Cards" columns={cardColumns} rows={cards} emptyMessage="No cards yet." />
              </Panel>
            ),
          },
          {
            value: "accounts",
            label: "Ad accounts",
            count: detail.adAccounts.length,
            content: (
              <Panel title="Connected ad accounts">
                {readOnlyNote("Clients connect and manage their own ad accounts. You see them here read-only.")}
                <DataTable
                  caption="Ad accounts"
                  columns={accountColumns}
                  rows={detail.adAccounts}
                  emptyMessage="The client hasn't connected an ad account yet."
                />
              </Panel>
            ),
          },
          {
            value: "campaigns",
            label: "Campaigns",
            count: detail.campaigns.length,
            content: (
              <Panel title="Campaigns">
                {readOnlyNote("Campaigns are built and published by the client. You see results here.")}
                <DataTable
                  caption="Campaigns"
                  columns={campaignColumns}
                  rows={detail.campaigns}
                  emptyMessage="No campaigns yet."
                />
              </Panel>
            ),
          },
          {
            value: "billing",
            label: "Billing",
            content: (
              <Panel title="Monthly statements" description="Card spend plus your agency fee (10%).">
                <DataTable
                  caption="Statements"
                  columns={statementColumns}
                  rows={detail.statements}
                  emptyMessage="The first statement is created at the end of the month."
                />
              </Panel>
            ),
          },
        ]}
      />

      <AllocateFundsDialog
        open={allocateOpen}
        onOpenChange={setAllocateOpen}
        client={client}
        agency={agency}
        onAllocate={allocate}
      />
    </div>
  );
}
