"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useCssVars } from "@/lib/hooks/useCssVars";
import { formatMoney } from "@/lib/utils/format";
import { Legend, PLOT, TooltipBox } from "./ChartTooltip";

const roasText = (v) => `${v.toFixed(2)}×`;

/**
 * Daily spend (bars, $) with ROAS (line, ×) underneath on the same days.
 * Two plots, each with one y-axis — never a dual axis, so neither scale can
 * be misread. A hidden table repeats the numbers for screen readers.
 *   data [{ day: "Nov 3", spend: 640, roas: 2.8 }]
 */
export default function SpendResultChart({ data, label }) {
  const [spendColor, roasColor, grid] = useCssVars(
    ["--chart-1", "--chart-2", "--chart-grid"],
    ["#0075ff", "#0ea5c9", "rgba(255,255,255,0.06)"],
  );
  const tooltip = ({ active, payload, label: day }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <TooltipBox
        title={day}
        rows={[
          { color: spendColor, label: "Spend", value: formatMoney(d.spend, { decimals: 0 }) },
          { color: roasColor, label: "ROAS", value: roasText(d.roas) },
        ]}
      />
    );
  };

  return (
    <figure className="flex min-w-0 flex-1 flex-col">
      <Legend
        items={[
          { label: "Daily spend", color: spendColor },
          { label: "ROAS", color: roasColor },
        ]}
      />
      <div role="img" aria-label={label} className="flex min-h-0 flex-1 flex-col gap-2">
        <div className={PLOT} style={{ minHeight: 200, flexGrow: 3 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} syncId="spend-result" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 6" />
              <XAxis dataKey="day" hide />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v) => formatMoney(v, { compact: true })}
              />
              <Tooltip cursor={{ fill: grid }} content={tooltip} />
              <Bar dataKey="spend" fill={spendColor} radius={[4, 4, 0, 0]} maxBarSize={14} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={PLOT} style={{ minHeight: 110, flexGrow: 1.4 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} syncId="spend-result" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 6" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={10} minTickGap={24} />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={52}
                domain={["dataMin - 0.2", "dataMax + 0.2"]}
                tickCount={3}
                tickFormatter={(v) => `${v.toFixed(1)}×`}
              />
              <Tooltip cursor={{ stroke: grid }} content={tooltip} />
              <Line
                type="monotone"
                dataKey="roas"
                stroke={roasColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bm_sr_only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Spend</th>
              <th scope="col">ROAS</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day}>
                <th scope="row">{d.day}</th>
                <td>{formatMoney(d.spend, { decimals: 0 })}</td>
                <td>{roasText(d.roas)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
