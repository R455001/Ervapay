"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useCssVars } from "@/lib/hooks/useCssVars";
import { PLOT, REF_LABEL, TooltipBox } from "./ChartTooltip";

/** BizzScore by month with the Good (650) and Excellent (750) lines. One axis. */
export default function ScoreHistory({ data, label }) {
  const [line, grid, muted] = useCssVars(
    ["--chart-1", "--chart-grid", "--text-muted"],
    ["#0075ff", "rgba(255,255,255,0.06)", "#a0aec0"],
  );
  const lo = Math.min(...data.map((d) => d.score), 650) - 30;
  const hi = Math.max(...data.map((d) => d.score), 750) + 20;
  return (
    <figure className="flex min-w-0 flex-1 flex-col">
      <div className={PLOT} style={{ minHeight: 220 }} role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 6" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} />
            <YAxis domain={[lo, hi]} axisLine={false} tickLine={false} width={40} />
            {[650, 750].map((y) => (
              <ReferenceLine
                key={y}
                y={y}
                stroke={muted}
                strokeOpacity={0.5}
                strokeDasharray="6 5"
                label={{
                  value: y === 650 ? "Good" : "Excellent",
                  position: "insideBottomRight",
                  className: REF_LABEL,
                }}
              />
            ))}
            <Tooltip
              cursor={{ stroke: grid }}
              content={({ active, payload, label: m }) =>
                active && payload?.length ? (
                  <TooltipBox title={m} rows={[{ color: line, label: "BizzScore", value: payload[0].value }]} />
                ) : null
              }
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke={line}
              strokeWidth={2.5}
              dot={{ r: 4, fill: line }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="bm_sr_only">
        <table>
          <caption>{label}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.month}>
                <th scope="row">{d.month}</th>
                <td>{d.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
