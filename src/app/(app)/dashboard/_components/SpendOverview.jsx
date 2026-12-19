"use client";

import { useState } from "react";
import Panel from "@/components/data/Panel/Panel";
import AreaTrendChart from "@/components/data/charts/AreaTrendChart";
import { Legend } from "@/components/data/charts/ChartTooltip";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import { useCssVars } from "@/lib/hooks/useCssVars";
import { formatPercent } from "@/lib/utils/format";
import styles from "./dashboard.module.css";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "spend", label: "Card spend" },
  { value: "deposits", label: "Deposits" },
];

export default function SpendOverview({ months, change }) {
  const [filter, setFilter] = useState("all");
  const [spendColor, depositColor, grid, surface] = useCssVars(
    ["--chart-1", "--chart-2", "--chart-grid", "--surface"],
    ["#0075ff", "#0ea5c9", "rgba(255,255,255,0.06)", "#0b1437"],
  );

  // Colors stay with their series when the filter hides one.
  const all = [
    { key: "spend", label: "Card spend", color: spendColor },
    { key: "deposits", label: "Deposits", color: depositColor, dashed: true, fillOpacity: 0.12 },
  ];
  const series = filter === "all" ? all : all.filter((s) => s.key === filter);

  return (
    <Panel
      title="Spend overview"
      meta={
        <span className={`bm_tabular ${styles.positiveSmall}`}>
          {formatPercent(change, { sign: true })} vs last year
        </span>
      }
      eyebrow="Card spend vs deposits"
      actions={
        <>
          <SegmentedControl label="Show series" options={FILTERS} value={filter} onChange={setFilter} />
          <Legend items={series} />
        </>
      }
    >
      <AreaTrendChart
        data={months}
        xKey="month"
        series={series}
        gridColor={grid}
        surfaceColor={surface}
        label="Monthly card spend and deposits over the last 12 months"
      />
    </Panel>
  );
}
