"use client";

import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { useMemo, useState } from "react";
import Button from "@/components/ui/Button/Button";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Switch from "@/components/ui/Switch/Switch";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import SpendResultChart from "@/components/data/charts/SpendResultChart";
import ShareBars from "@/components/data/charts/ShareBars";
import { IconDownload } from "@/components/icons";
import { AD_PLATFORMS, platformById } from "@/lib/ads/platforms";
import { PREVIOUS_CHANGE, delivery } from "@/lib/dev/demo-ads";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney, formatNumber, formatPercent } from "@/lib/utils/format";
import styles from "./reports.module.css";

const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
const ratios = (r) => ({
  ...r,
  ctr: r.impressions ? (r.clicks / r.impressions) * 100 : 0,
  cpa: r.results ? r.spend / r.results : null,
  roas: r.spend ? r.revenue / r.spend : null,
});

/** invert: lower is better (CPA). neutral: no good/bad color (spend). */
function Kpi({ label, value, change, invert, neutral }) {
  const good = change == null || neutral ? null : invert ? change < 0 : change > 0;
  return (
    <div className={`bm_glass ${styles.kpi}`}>
      <span className={styles.kpiLabel}>{label}</span>
      <strong className={`bm_tabular ${styles.kpiValue}`}>{value}</strong>
      {change != null && (
        <span
          className={`bm_tabular ${styles.change}`}
          data-good={good || undefined}
          data-bad={good === false || undefined}
        >
          {formatPercent(change, { sign: true })} <span className="bm_text_muted">vs previous</span>
        </span>
      )}
    </div>
  );
}

export default function Reports({ campaigns, daily }) {
  const [range, setRange] = useState("30");
  const [compare, setCompare] = useState(true);
  const [platform, setPlatform] = useState("all");
  const [breakdown, setBreakdown] = useState("campaign");

  // Share of the month in the chosen range (demo: campaigns hold 30-day totals).
  const days = daily.slice(-Number(range));
  const share = sum(days, "spend") / sum(daily, "spend");

  const rows = useMemo(
    () =>
      campaigns
        .filter((c) => c.spend > 0 && (platform === "all" || c.platform === platform))
        .map((c) => {
          const spend = c.spend * share;
          return ratios({
            id: c.id,
            name: c.name,
            platform: c.platform,
            spend,
            results: Math.round(c.results * share),
            revenue: c.revenue * share,
            ...delivery(c.platform, spend),
          });
        }),
    [campaigns, platform, share],
  );

  const totals = ratios({
    spend: sum(rows, "spend"),
    impressions: sum(rows, "impressions"),
    clicks: sum(rows, "clicks"),
    results: sum(rows, "results"),
    revenue: sum(rows, "revenue"),
  });
  const prev = ratios(
    Object.fromEntries(
      ["spend", "impressions", "clicks", "results", "revenue"].map((k) => [k, totals[k] / (1 + PREVIOUS_CHANGE[k])]),
    ),
  );
  const change = (k) => (compare && prev[k] ? ((totals[k] - prev[k]) / prev[k]) * 100 : null);

  const byPlatform = AD_PLATFORMS.map((p) => {
    const rs = rows.filter((r) => r.platform === p.id);
    return ratios({
      id: p.id,
      name: p.label,
      platform: p.id,
      spend: sum(rs, "spend"),
      results: sum(rs, "results"),
      revenue: sum(rs, "revenue"),
      impressions: sum(rs, "impressions"),
      clicks: sum(rs, "clicks"),
    });
  }).filter((r) => r.spend > 0);

  const scale = rows.length ? totals.spend / sum(days, "spend") : 0;
  const byDay = days.map((d) => {
    const spend = d.spend * scale;
    return ratios({
      id: d.day,
      name: d.day,
      spend,
      results: Math.round((totals.results * d.spend) / sum(days, "spend")),
      revenue: spend * d.roas,
      ...delivery(platform === "all" ? "meta" : platform, spend),
    });
  });

  const table = breakdown === "platform" ? byPlatform : breakdown === "day" ? byDay : rows;
  const nameHeader = { campaign: "Campaign", platform: "Platform", day: "Day" }[breakdown];

  const columns = [
    {
      key: "name",
      header: nameHeader,
      render: (r) => (
        <span className={styles.name}>
          {r.platform && breakdown !== "day" && <PlatformLogo id={r.platform} size={24} />}
          <strong>{r.name}</strong>
        </span>
      ),
    },
    {
      key: "spend",
      header: "Spend",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatMoney(r.spend)}</span>,
    },
    {
      key: "impressions",
      header: "Impressions",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatNumber(r.impressions)}</span>,
    },
    {
      key: "clicks",
      header: "Clicks",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatNumber(r.clicks)}</span>,
    },
    {
      key: "ctr",
      header: "CTR",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.ctr.toFixed(2)}%</span>,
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
      render: (r) => <span className="bm_tabular">{r.cpa ? formatMoney(r.cpa) : "—"}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      render: (r) => <span className="bm_tabular">{r.roas ? `${r.roas.toFixed(2)}×` : "—"}</span>,
    },
  ];

  function exportCsv() {
    downloadCsv(`ads-report-${breakdown}.csv`, table, [
      { header: nameHeader, value: (r) => r.name },
      { header: "Spend", value: (r) => r.spend.toFixed(2) },
      { header: "Impressions", value: (r) => r.impressions },
      { header: "Clicks", value: (r) => r.clicks },
      { header: "CTR %", value: (r) => r.ctr.toFixed(2) },
      { header: "Results", value: (r) => r.results },
      { header: "CPA", value: (r) => (r.cpa ? r.cpa.toFixed(2) : "") },
      { header: "ROAS", value: (r) => (r.roas ? r.roas.toFixed(2) : "") },
    ]);
  }

  return (
    <div className={styles.page}>
      <section className={`bm_glass ${styles.toolbar}`} aria-label="Report options">
        <SegmentedControl
          label="Date range"
          value={range}
          onChange={(v) => v && setRange(v)}
          options={[
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
          ]}
        />
        <span className={styles.toggle}>
          <Switch id="compare" checked={compare} onChange={setCompare} />
          <label htmlFor="compare">Compare to previous period</label>
        </span>
        <span className={styles.selects}>
          <Select
            label="Platform"
            value={platform}
            onChange={setPlatform}
            options={[
              { value: "all", label: "All platforms" },
              ...AD_PLATFORMS.filter((p) => campaigns.some((c) => c.platform === p.id && c.spend)).map((p) => ({
                value: p.id,
                label: p.label,
              })),
            ]}
          />
          <Select
            label="Breakdown"
            value={breakdown}
            onChange={setBreakdown}
            options={[
              { value: "campaign", label: "By campaign" },
              { value: "platform", label: "By platform" },
              { value: "day", label: "By day" },
            ]}
          />
          <Button variant="secondary" icon={<IconDownload size={16} />} onClick={exportCsv} disabled={!table.length}>
            Export CSV
          </Button>
        </span>
      </section>

      <section className={styles.kpis} aria-label="Totals">
        <Kpi label="Spend" value={formatMoney(totals.spend)} change={change("spend")} neutral />
        <Kpi label="Impressions" value={formatNumber(totals.impressions)} change={change("impressions")} />
        <Kpi label="Clicks" value={formatNumber(totals.clicks)} change={change("clicks")} />
        <Kpi label="CTR" value={`${totals.ctr.toFixed(2)}%`} change={change("ctr")} />
        <Kpi label="Results" value={formatNumber(totals.results)} change={change("results")} />
        <Kpi label="CPA" value={totals.cpa ? formatMoney(totals.cpa) : "—"} change={change("cpa")} invert />
        <Kpi label="ROAS" value={totals.roas ? `${totals.roas.toFixed(2)}×` : "—"} change={change("roas")} />
      </section>

      <div className={styles.charts}>
        <Panel
          title="Spend and ROAS"
          description={`Last ${range} days, ${platform === "all" ? "all platforms" : platformById(platform)?.label}`}
        >
          <SpendResultChart
            data={byDay.map((d) => ({ day: d.name, spend: Math.round(d.spend), roas: Math.round(d.roas * 100) / 100 }))}
            label={`Daily spend and ROAS, last ${range} days`}
          />
        </Panel>
        <Panel title="Spend by platform">
          <ShareBars
            items={byPlatform.map((p) => ({ id: p.id, label: p.name, amount: Math.round(p.spend) }))}
            label="Spend by platform"
          />
        </Panel>
      </div>

      <Panel title={`Results by ${nameHeader.toLowerCase()}`}>
        <DataTable
          key={`${breakdown}-${platform}-${range}`}
          caption={`Results by ${nameHeader.toLowerCase()}`}
          columns={columns}
          rows={table}
          pagination={breakdown === "day"}
          emptyMessage="No spend in this period."
        />
        {table.length > 1 && (
          <dl className={styles.totals}>
            <div>
              <dt>Total spend</dt>
              <dd className="bm_tabular">{formatMoney(totals.spend)}</dd>
            </div>
            <div>
              <dt>Results</dt>
              <dd className="bm_tabular">{formatNumber(totals.results)}</dd>
            </div>
            <div>
              <dt>CPA</dt>
              <dd className="bm_tabular">{totals.cpa ? formatMoney(totals.cpa) : "—"}</dd>
            </div>
            <div>
              <dt>ROAS</dt>
              <dd className="bm_tabular">{totals.roas ? `${totals.roas.toFixed(2)}×` : "—"}</dd>
            </div>
          </dl>
        )}
      </Panel>
    </div>
  );
}
