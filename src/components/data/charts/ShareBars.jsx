import { formatMoney } from "@/lib/utils/format";

/**
 * Labeled share bars (e.g. spend by platform). Every bar carries its name and
 * value as text, so color is never the only way to tell them apart.
 *   items [{ id, label, amount }] — colors follow --chart-1..4 in order.
 */
export default function ShareBars({ items, label }) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <ul className="flex flex-col gap-[14px]" aria-label={label}>
      {items.map((item, i) => {
        const share = total ? Math.round((item.amount / total) * 100) : 0;
        const color = `var(--chart-${i + 1})`;
        return (
          <li key={item.id} className="flex flex-col gap-[6px]">
            <div className="flex items-center justify-between gap-2 text-12">
              <span className="flex items-center gap-[6px] font-medium">
                <span className="size-2 rounded-[50%]" style={{ background: color }} aria-hidden />
                {item.label}
              </span>
              <span className="bm_tabular">
                <strong className="font-semibold">{formatMoney(item.amount, { decimals: 0 })}</strong>{" "}
                <span className="text-muted">({share}%)</span>
              </span>
            </div>
            <div className="h-[6px] overflow-hidden rounded-[var(--radius-full)] bg-chart-track" aria-hidden>
              <span
                className="block h-full rounded-[var(--radius-full)]"
                style={{ width: `${share}%`, background: color }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
