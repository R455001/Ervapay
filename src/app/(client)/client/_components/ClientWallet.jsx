"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconArrowDownLeft, IconArrowUpRight, IconBank, IconDownload, IconPlus, IconWallet } from "@/components/icons";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney } from "@/lib/utils/format";
import RequestFundsDialog from "./RequestFundsDialog";
import styles from "./client-pages.module.css";

/** Client wallet: money from the agency in, card spend out. No add funds / withdraw — the agency moves money. */
export default function ClientWallet({ client, agencyName, ledger }) {
  const [filter, setFilter] = useState("all");
  const [requests, setRequests] = useState([]);
  const rows = ledger.filter((l) => filter === "all" || (filter === "in" ? l.amount > 0 : l.amount < 0));
  const r = client.autoReplenish;
  const inThisMonth = ledger.filter((l) => l.amount > 0).reduce((s, l) => s + l.amount, 0);
  const outThisMonth = -ledger.filter((l) => l.amount < 0).reduce((s, l) => s + l.amount, 0);

  const columns = [
    { key: "date", header: "Date", render: (l) => <span className="bm_tabular">{l.date}</span> },
    {
      key: "title",
      header: "Description",
      render: (l) => (
        <span className={styles.entry}>
          <span className={styles.entryIcon} data-in={l.amount > 0 || undefined} aria-hidden>
            {l.amount > 0 ? <IconArrowDownLeft size={16} /> : <IconArrowUpRight size={16} />}
          </span>
          <span className={styles.stack}>
            <strong>{l.title}</strong>
            <span className={styles.sub}>{l.meta}</span>
          </span>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (l) => (
        <span className={`bm_tabular ${styles.amount}`} data-in={l.amount > 0 || undefined}>
          {formatMoney(l.amount, { sign: true })}
        </span>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      align: "right",
      render: (l) => <span className="bm_tabular bm_text_muted">{formatMoney(l.balance)}</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>Money {agencyName} adds for you, and what your cards spend.</p>
        <RequestFundsDialog
          agencyName={agencyName}
          trigger={<Button icon={<IconPlus size={18} />}>Request funds</Button>}
          onSent={(v) => {
            setRequests((list) => [{ ...v, id: Date.now() }, ...list]);
            toast.success("Request sent", { description: `${agencyName} will review ${formatMoney(v.amount)}.` });
          }}
        />
      </div>

      <section className={styles.kpis} aria-label="Wallet">
        <StatCard
          label="Wallet balance"
          value={formatMoney(client.wallet)}
          icon={IconWallet}
          note={`Last top-up ${client.lastFunded}`}
        />
        <StatCard
          label="Added this month"
          value={formatMoney(inThisMonth)}
          icon={IconArrowDownLeft}
          glow="success"
          note={`From ${agencyName} + refunds`}
        />
        <StatCard
          label="Spent this month"
          value={formatMoney(outThisMonth)}
          icon={IconArrowUpRight}
          glow="info"
          note="Card payments"
        />
        <StatCard
          label="Credit available"
          value={formatMoney(client.credit.limit - client.credit.used)}
          icon={IconBank}
          note={`of ${formatMoney(client.credit.limit, { decimals: 0 })} limit`}
        />
      </section>

      <Callout>
        {r.on
          ? `Auto top-up is on: when your balance goes below ${formatMoney(r.below, { decimals: 0 })}, ${agencyName} tops it up to ${formatMoney(r.topUpTo, { decimals: 0 })}.`
          : `Auto top-up is off. Use Request funds when you need more for ads.`}
      </Callout>

      {requests.length > 0 && (
        <Panel title="Your requests">
          <ul className={styles.simpleList}>
            {requests.map((q) => (
              <li key={q.id}>
                <span className="bm_tabular">{formatMoney(q.amount)}</span>
                <span className={styles.sub}>{q.reason}</span>
                <span className={styles.pending}>Waiting for {agencyName}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel
        title="Activity"
        actions={
          <div className={styles.panelActions}>
            <SegmentedControl
              label="Show"
              value={filter}
              onChange={(v) => v && setFilter(v)}
              options={[
                { value: "all", label: "All" },
                { value: "in", label: "Money in" },
                { value: "out", label: "Card spend" },
              ]}
            />
            <Button
              size="sm"
              variant="secondary"
              icon={<IconDownload size={14} />}
              onClick={() =>
                downloadCsv("wallet-activity.csv", rows, [
                  { header: "Date", value: (l) => l.date },
                  { header: "Description", value: (l) => `${l.title} (${l.meta})` },
                  { header: "Amount", value: (l) => l.amount.toFixed(2) },
                  { header: "Balance", value: (l) => l.balance.toFixed(2) },
                ])
              }
            >
              CSV
            </Button>
          </div>
        }
      >
        <DataTable
          key={filter}
          caption="Wallet activity"
          columns={columns}
          rows={rows}
          pagination
          emptyMessage="Nothing here yet."
        />
      </Panel>
    </div>
  );
}
