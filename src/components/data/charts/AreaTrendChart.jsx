"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/utils/format";
import { PLOT, REF_LABEL, TooltipBox } from "./ChartTooltip";

/**
 * Area/line chart for money over time.
 *   data     [{ [xKey]: "Jan", spend: 1200, deposits: 3800 }]
 *   series   [{ key, label, color, dashed?, fillOpacity? }]  — colors already resolved
 *   reference { value, label }   dashed horizontal line (e.g. reserve floor)
 *   peak     true → marks the highest point of the first series
 * Always one y-axis. A hidden table carries the same numbers for screen readers.
 */
export default function AreaTrendChart({
  data,
  xKey,
  series,
  height = 288,
  reference,
  peak,
  label,
  gridColor,
  surfaceColor,
  referenceColor = "rgba(160, 174, 192, 0.6)",
}) {
  const first = series[0];
  const peakPoint = peak ? data.reduce((max, d) => (d[first.key] > max[first.key] ? d : max), data[0]) : null;

  return (
    <figure className="flex min-w-0 flex-1 flex-col">
      <div className={PLOT} style={{ minHeight: height }} role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 28, right: 8, bottom: 0, left: 0 }}>
            <defs>
              {series.map((s) => (
                <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={s.fillOpacity ?? 0.35} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 6" />
            <XAxis dataKey={xKey} axisLine={false} tickLine={false} tickMargin={10} minTickGap={16} />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={52}
              tickFormatter={(v) => formatMoney(v, { compact: true })}
            />
            <Tooltip
              cursor={{ stroke: gridColor, strokeWidth: 1, strokeDasharray: "4 4" }}
              content={({ active, payload, label: x }) =>
                active && payload?.length ? (
                  <TooltipBox
                    title={x}
                    rows={payload.map((p) => {
                      const s = series.find((item) => item.key === p.dataKey);
                      return { color: s.color, label: s.label, value: formatMoney(p.value, { decimals: 0 }) };
                    })}
                  />
                ) : null
              }
            />
            {reference && (
              <ReferenceLine
                y={reference.value}
                stroke={referenceColor}
                strokeDasharray="6 5"
                ifOverflow="extendDomain"
                strokeWidth={1.5}
                label={{ value: reference.label, position: "insideBottomRight", className: REF_LABEL }}
              />
            )}
            {series.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray={s.dashed ? "6 5" : undefined}
                fill={`url(#fill-${s.key})`}
                activeDot={{ r: 5, strokeWidth: 2, stroke: surfaceColor, fill: s.color }}
                isAnimationActive={false}
              />
            ))}
            {peakPoint && (
              <ReferenceDot
                x={peakPoint[xKey]}
                y={peakPoint[first.key]}
                r={5}
                fill={first.color}
                stroke={surfaceColor}
                strokeWidth={2}
                label={{
                  value: `Peak ${formatMoney(peakPoint[first.key], { compact: true })}`,
                  position: "top",
                  offset: 12,
                  className: "fill-fg text-12 font-bold",
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bm_sr_only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{xKey}</th>
              {series.map((s) => (
                <th key={s.key} scope="col">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d[xKey]}>
                <th scope="row">{d[xKey]}</th>
                {series.map((s) => (
                  <td key={s.key}>{formatMoney(d[s.key], { decimals: 0 })}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
