"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button/Button";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import ShareBars from "@/components/data/charts/ShareBars";
import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { ClientMark } from "@/components/domain/clients/ClientBits";
import { IconCard, IconCheck, IconDownload, IconMegaphone, IconTrendUp } from "@/components/icons";
import { platformById } from "@/lib/ads/platforms";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import styles from "./agency-ads.module.css";

/** Sum campaigns into rows by `keyOf`. */
function group(campaigns, keyOf, extra) {
  const map = new Map();
  for (const k of campaigns) {
    const id = keyOf(k);
    const row = map.get(id) ?? { id, ...extra(k), spend: 0, results: 0, revenue: 0, campaigns: 0 };
    row.spend += k.spend;
    row.results += k.results;
    row.revenue += k.revenue;
    row.campaigns += 1;
    map.set(id, row);
  }
  return [...map.values()]
    .map((r) => ({ ...r, cpa: r.results ? r.spend / r.results : null, roas: r.spend ? r.revenue / r.spend : null }))
    .sort((a, b) => b.spend - a.spend);
}

const BREAKDOWNS = [
  { value: "client", label: "By client" },
  { value: "platform", label: "By platform" },
];

/** All clients' ad results this month, by client or platform. Read-only. */
export default function AgencyReports({ campaigns }) {
  const [by, setBy] = useState("client");
  const t = campaigns.reduce(
    (a, k) => ({ spend: a.spend + k.spend, results: a.results + k.results, revenue: a.revenue + k.revenue }),
    { spend: 0, results: 0, revenue: 0 },
  );
  const byClient = group(
    campaigns,
    (k) => k.clientId,
    (k) => ({ name: k.clientName, client: k.client }),
  );
  const byPlatform = group(
    campaigns,
    (k) => k.platform,
    (k) => ({ name: platformById(k.platform).label }),
  );
  const rows = by === "client" ? byClient : byPlatform;

  // Four colors at most: the top three platforms, the rest as "Other".
  const share = byPlatform.slice(0, 3).map((p) => ({ id: p.id, label: p.name, amount: p.spend }));
  const rest = byPlatform.slice(3).reduce((s, p) => s + p.spend, 0);
  if (rest) share.push({ id: "other", label: "Other platforms", amount: rest });

  const columns = [
    {
      key: "name",
      header: by === "client" ? "Client" : "Platform",
      render: (r) =>
        by === "client" ? (
          <span className={styles.cell}>
            <ClientMark client={r.client} size="sm" />
            <Link href={`/clients/${r.id}`} className={styles.link}>
              {r.name}
            </Link>
          </span>
        ) : (
          <span className={styles.cell}>
            <PlatformLogo id={r.id} size={28} />
            <strong>{r.name}</strong>
          </span>
        ),
    },
    {
      key: "campaigns",
      header: "Campaigns",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.campaigns}</span>,
    },
    {
      key: "spend",
      header: "Spend",
      align: "right",
      sortable: true,
      sortValue: (r) => r.spend,
      render: (r) => <span className="bm_tabular">{formatMoney(r.spend)}</span>,
    },
    {
      key: "results",
      header: "Results",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatNumber(r.results)}</span>,
    },
    {
      key: "cpa",
      header: "CPA",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.cpa != null ? formatMoney(r.cpa) : "—"}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      sortable: true,
      sortValue: (r) => r.roas ?? 0,
      render: (r) => <span className="bm_tabular">{r.roas != null ? `${r.roas.toFixed(2)}×` : "—"}</span>,
    },
  ];

  function exportCsv() {
    downloadCsv(`client-ads-${by}.csv`, rows, [
      { header: by === "client" ? "Client" : "Platform", value: (r) => r.name },
      { header: "Campaigns", value: (r) => r.campaigns },
      { header: "Spend", value: (r) => r.spend.toFixed(2) },
      { header: "Results", value: (r) => r.results },
      { header: "CPA", value: (r) => (r.cpa != null ? r.cpa.toFixed(2) : "") },
      { header: "ROAS", value: (r) => (r.roas != null ? r.roas.toFixed(2) : "") },
    ]);
  }

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        This month, across every client. Numbers come from the clients&apos; ad accounts.
      </p>

      <section className={styles.kpis} aria-label="All clients this month">
        <StatCard label="Ad spend" value={formatMoney(t.spend)} icon={IconCard} />
        <StatCard label="Results" value={formatNumber(t.results)} icon={IconCheck} glow="success" />
        <StatCard
          label="Blended CPA"
          value={t.results ? formatMoney(t.spend / t.results) : "—"}
          icon={IconMegaphone}
          glow="info"
        />
        <StatCard
          label="Blended ROAS"
          value={t.spend ? `${(t.revenue / t.spend).toFixed(2)}×` : "—"}
          icon={IconTrendUp}
        />
      </section>

      <div className={styles.split}>
        <Panel
          title="Breakdown"
          actions={
            <>
              <SegmentedControl label="Break down" options={BREAKDOWNS} value={by} onChange={setBy} />
              <Button
                variant="secondary"
                size="sm"
                icon={<IconDownload size={14} />}
                onClick={exportCsv}
                disabled={!rows.length}
              >
                Export CSV
              </Button>
            </>
          }
        >
          <DataTable
            caption={by === "client" ? "Results by client" : "Results by platform"}
            columns={columns}
            rows={rows}
            emptyMessage="No ad results yet this month."
          />
        </Panel>
        <Panel title="Spend by platform">
          {share.length ? (
            <ShareBars items={share} label="Ad spend by platform this month" />
          ) : (
            <p className={styles.muted}>No spend yet.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
