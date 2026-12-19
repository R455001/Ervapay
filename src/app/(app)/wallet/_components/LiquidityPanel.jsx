"use client";

import { useState } from "react";
import Panel from "@/components/data/Panel/Panel";
import AreaTrendChart from "@/components/data/charts/AreaTrendChart";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import { useCssVars } from "@/lib/hooks/useCssVars";
import { formatMoney } from "@/lib/utils/format";
import styles from "./wallet.module.css";

/** Daily closing balance from the ledger. series: { "7D": [{ label, balance }], "30D": …, "90D": …, YTD: … } */
export default function LiquidityPanel({ series, reserveFloor = null }) {
  const [range, setRange] = useState("30D");
  const [lineColor, grid, surface] = useCssVars(
    ["--chart-1", "--chart-grid", "--surface"],
    ["#0075ff", "rgba(255,255,255,0.06)", "#0b1437"],
  );

  const ranges = Object.keys(series);
  const data = series[range];
  const peak = data.reduce((max, d) => (d.balance > max.balance ? d : max), data[0]);

  return (
    <Panel
      title="Balance trend"
      eyebrow={reserveFloor ? "Available balance vs reserve floor" : "Available balance, end of each day"}
      actions={<SegmentedControl label="Date range" options={ranges} value={range} onChange={setRange} />}
    >
      <ul className={styles.chartFacts}>
        <li>
          <span className={styles.factDot} aria-hidden />
          Peak <strong className="bm_tabular">{formatMoney(peak.balance)}</strong>
          <span className="bm_text_muted">({peak.label})</span>
        </li>
        {reserveFloor && (
          <li>
            <span className={styles.factDash} aria-hidden />
            Reserve floor <strong className="bm_tabular">{formatMoney(reserveFloor)}</strong>
          </li>
        )}
      </ul>
      <AreaTrendChart
        data={data}
        xKey="label"
        series={[{ key: "balance", label: "Available balance", color: lineColor }]}
        reference={
          reserveFloor
            ? { value: reserveFloor, label: `Reserve ${formatMoney(reserveFloor, { compact: true })}` }
            : undefined
        }
        peak
        height={260}
        gridColor={grid}
        surfaceColor={surface}
        label={`Available balance, ${range}${reserveFloor ? `, with the reserve floor at ${formatMoney(reserveFloor)}` : ""}`}
      />
    </Panel>
  );
}
