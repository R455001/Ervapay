import { formatMoney } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/**
 * Seven thin bars for a week. The highest day is highlighted in brand blue
 * with its value; others are neutral and show their value on hover/focus.
 */
export default function WeekBars({ days, label }) {
  const max = Math.max(...days.map((d) => d.amount));

  return (
    <ul className="flex h-[192px] items-end justify-between gap-2 px-1 pt-6 pb-0" aria-label={label}>
      {days.map((d) => {
        const peak = d.amount === max;
        return (
          <li
            key={d.day}
            className="group/bar relative flex h-full flex-1 flex-col items-center justify-end gap-[6px] rounded-sm"
            data-peak={peak || undefined}
            tabIndex={0}
          >
            <span className="flex w-full flex-1 items-end justify-center" aria-hidden>
              <span
                className={cn(
                  "relative min-h-[6px] w-full max-w-[28px] rounded-[8px_8px_3px_3px] bg-chart-track transition-[background-color] duration-200 ease-[ease]",
                  peak
                    ? "bg-brand-fill shadow-[0_0_15px_color-mix(in_oklab,var(--brand)_45%,transparent)]"
                    : "group-hover/bar:bg-[color-mix(in_oklab,var(--brand)_50%,transparent)] group-focus-visible/bar:bg-[color-mix(in_oklab,var(--brand)_50%,transparent)]",
                )}
                style={{ height: `${(d.amount / max) * 100}%` }}
              >
                <span
                  className={cn(
                    "bm_tabular pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 [transform:translateX(-50%)] rounded-[4px] bg-brand-fill px-[6px] py-px text-[10px] font-bold whitespace-nowrap text-white transition-[opacity] duration-200 ease-[ease]",
                    peak ? "opacity-100" : "opacity-0 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100",
                  )}
                >
                  {formatMoney(d.amount, { compact: true })}
                </span>
              </span>
            </span>
            <span className={cn("text-12 text-muted", peak && "font-bold text-brand-ink")} aria-hidden>
              {d.day[0]}
            </span>
            <span className="bm_sr_only">
              {d.day}: {formatMoney(d.amount)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
