"use client";

import Link from "next/link";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { ClientMark, PlatformMarks } from "@/components/domain/clients/ClientBits";
import { IconCard, IconCheck, IconMegaphone, IconTrendUp, IconInfo } from "@/components/icons";
import { formatMoney, formatNumber, formatPercent } from "@/lib/utils/format";
import styles from "./ads-overview.module.css";

const TONE = { rejected: "danger", login: "warning", limit: "warning", paused: "neutral" };
const KIND = {
  rejected: "Ad rejected",
  login: "Needs re-login",
  limit: "Card near its limit",
  paused: "Client paused",
};

/** F10 — agency view: every client's ad results, read-only, plus what needs attention. */
export default function AdsOverview({ rows, attention }) {
  const t = rows.reduce(
    (a, r) => ({ spend: a.spend + r.spend, results: a.results + r.results, revenue: a.revenue + r.revenue }),
    { spend: 0, results: 0, revenue: 0 },
  );

  const columns = [
    {
      key: "client",
      header: "Client",
      render: (r) => (
        <span className={styles.client}>
          <ClientMark client={r} />
          <span className={styles.stack}>
            <Link href={`/clients/${r.id}`} className={styles.clientName}>
              {r.name}
            </Link>
            <span className={styles.muted}>{r.contact.name}</span>
          </span>
        </span>
      ),
    },
    {
      key: "platforms",
      header: "Platforms",
      render: (r) => <PlatformMarks ids={r.platforms} showCount={false} />,
    },
    {
      key: "active",
      header: "Active campaigns",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.activeCampaigns}</span>,
    },
    {
      key: "spend",
      header: "Spend this month",
      align: "right",
      sortable: true,
      sortValue: (r) => r.spend,
      render: (r) => (
        <span className={styles.spend}>
          <span className="bm_tabular">{formatMoney(r.spend)}</span>
          {r.spendChange !== 0 && (
            <span className={`bm_tabular ${styles.change}`} data-down={r.spendChange < 0 || undefined}>
              {formatPercent(r.spendChange, { sign: true })}
            </span>
          )}
        </span>
      ),
    },
    {
      key: "cpa",
      header: "CPA",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.results ? formatMoney(r.spend / r.results) : "—"}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      sortable: true,
      sortValue: (r) => (r.spend ? r.revenue / r.spend : 0),
      render: (r) => <span className="bm_tabular">{r.spend ? `${(r.revenue / r.spend).toFixed(2)}×` : "—"}</span>,
    },
    {
      key: "alerts",
      header: "Alerts",
      align: "right",
      render: (r) => {
        const n = attention.filter((a) => a.clientId === r.id).length;
        return n ? <Badge tone="warning">{n}</Badge> : <span className="bm_text_muted">—</span>;
      },
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Clients run their own campaigns. You see results here — nothing on this page changes their ads.
      </p>

      <section className={styles.kpis} aria-label="All clients this month">
        <StatCard label="Client ad spend" value={formatMoney(t.spend)} icon={IconCard} note="This month" />
        <StatCard label="Results" value={formatNumber(t.results)} icon={IconCheck} glow="success" />
        <StatCard label="Blended CPA" value={formatMoney(t.spend / t.results)} icon={IconMegaphone} glow="info" />
        <StatCard label="Blended ROAS" value={`${(t.revenue / t.spend).toFixed(2)}×`} icon={IconTrendUp} />
      </section>

      <div className={styles.layout}>
        <Panel title="Clients" description="Sorted by spend. Open a client for campaigns and cards.">
          <DataTable caption="Client ad results" columns={columns} rows={rows} emptyMessage="No client ads yet." />
        </Panel>

        <Panel
          title="Needs attention"
          meta={<Badge tone={attention.length ? "warning" : "success"}>{attention.length}</Badge>}
        >
          {attention.length ? (
            <ul className={styles.alerts}>
              {attention.map((a) => (
                <li key={a.id} className={styles.alert}>
                  <span className={styles.alertHead}>
                    <span className={styles.alertClient}>{a.clientName}</span>
                    <Badge tone={TONE[a.kind]} dot>
                      {KIND[a.kind]}
                    </Badge>
                  </span>
                  <strong>{a.title}</strong>
                  <span className={styles.muted}>{a.text}</span>
                  <span className={styles.alertActions}>
                    <Link href={`/clients/${a.clientId}`} className={styles.link}>
                      View client
                    </Link>
                    {a.kind !== "paused" && (
                      <button
                        type="button"
                        className={styles.link}
                        onClick={() => toast.success(`${a.clientName} notified`, { description: a.title })}
                      >
                        Notify client
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>
              <IconInfo size={14} aria-hidden /> Nothing needs you right now.
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
