import { cn } from "@/lib/utils/cn";

/**
 * Key/value summary box (fees, totals).
 * rows: [{ label, value, tone?: "success", total?: true }] — a total row
 * gets a divider above it and larger text.
 */
export default function SummaryList({ rows, label }) {
  return (
    <dl
      className="flex flex-col gap-2 rounded-md border border-[color-mix(in_oklab,var(--text)_5%,transparent)] bg-[color-mix(in_oklab,var(--text)_3%,transparent)] p-[14px] text-[13px]"
      aria-label={label}
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            "flex items-baseline justify-between gap-3",
            row.total && "mt-1 border-t border-[color-mix(in_oklab,var(--text)_8%,transparent)] pt-2",
          )}
        >
          <dt className={row.total ? "font-semibold" : "text-muted"}>{row.label}</dt>
          <dd
            className={cn(
              "bm_tabular",
              row.total ? "text-16 font-bold" : "text-right",
              row.tone === "success" && "text-success",
              row.tone === "success" && !row.total && "font-semibold",
            )}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
