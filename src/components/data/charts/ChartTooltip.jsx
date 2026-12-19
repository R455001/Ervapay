import { cn } from "@/lib/utils/cn";

/** Plot box: the ResponsiveContainer is pinned inside so the plot can grow; Recharts text is styled by its class names. */
export const PLOT =
  "relative w-full min-w-0 flex-1 [&_.recharts-cartesian-axis-tick-value]:fill-muted [&_.recharts-cartesian-axis-tick-value]:text-12 [&_.recharts-cartesian-axis-tick-value]:font-semibold [&_.recharts-surface]:overflow-visible [&>.recharts-responsive-container]:absolute [&>.recharts-responsive-container]:inset-0";
export const REF_LABEL = "fill-muted text-[11px] font-semibold";

/**
 * Glass tooltip for Recharts. `rows` = [{ color, label, value }].
 * Text uses text tokens; the colored dot carries series identity.
 */
export function TooltipBox({ title, rows }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-line bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] p-3 shadow-[0_8px_24px_rgb(0_0_0/35%)] backdrop-blur-[12px]">
      {title && <p className="mb-[2px] text-12 font-semibold tracking-[0.06em] text-muted uppercase">{title}</p>}
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-2 text-12 font-semibold">
          <span className="size-2 rounded-[50%]" style={{ background: row.color }} aria-hidden />
          <span className="bm_tabular">{row.value}</span>
          <span className="font-medium text-muted">{row.label}</span>
        </p>
      ))}
    </div>
  );
}

export function Legend({ items }) {
  return (
    <ul className="flex items-center gap-3 text-12 text-muted">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-[6px] whitespace-nowrap">
          <span
            className={cn(
              "h-0 w-[14px] rounded-[2px] border-t-[3px] [border-top-color:var(--mark)]",
              item.dashed &&
                "h-[2px] border-t-0 bg-[repeating-linear-gradient(90deg,var(--mark)_0_4px,transparent_4px_7px)]",
            )}
            data-dashed={item.dashed || undefined}
            style={{ "--mark": item.color }}
            aria-hidden
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
