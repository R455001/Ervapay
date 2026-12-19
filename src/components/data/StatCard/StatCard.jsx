import { IconTrendDown, IconTrendUp } from "@/components/icons";
import { cn } from "@/lib/utils/cn";
import { formatPercent } from "@/lib/utils/format";

const GLOWS = {
  brand: "bg-[color-mix(in_oklab,var(--brand)_20%,transparent)]",
  info: "bg-[color-mix(in_oklab,var(--info)_15%,transparent)]",
  success: "bg-[color-mix(in_oklab,var(--success)_15%,transparent)]",
};

/**
 * KPI card: label, big value, icon tile, and a footer.
 *   trend     { value: 5.5, label: "vs last month" } — green up / red down;
 *             add invert: true where going down is good (e.g. money spent)
 *   note      footer badge text when there is no trend ("4 issued this week")
 *   glow      corner light color: "brand" | "info" | "success"
 */
export default function StatCard({ label, value, icon: Icon, trend, note, glow = "brand" }) {
  const up = trend && trend.value >= 0;
  const good = trend && (trend.invert ? !up : up);
  const TrendIcon = up ? IconTrendUp : IconTrendDown;

  return (
    <article className="bm_glass relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden p-6 transition-[background-color] duration-300 ease-[ease] hover:bg-[color-mix(in_oklab,var(--surface)_80%,transparent)]">
      <span
        className={cn("pointer-events-none absolute -right-8 -bottom-8 size-28 rounded-[50%] blur-[24px]", GLOWS[glow])}
        aria-hidden
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-12 font-semibold tracking-[0.06em] text-muted uppercase">{label}</p>
          <p className="bm_tabular text-24 leading-[var(--lh-tight)] font-bold tracking-[-0.02em] whitespace-nowrap">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-fill text-white shadow-[0_4px_14px_color-mix(in_oklab,var(--brand)_45%,transparent)]"
            aria-hidden
          >
            <Icon size={20} />
          </span>
        )}
      </div>
      <div className="relative flex items-center gap-[6px] text-12">
        {trend && (
          <>
            <span
              className={cn(
                "bm_tabular inline-flex items-center gap-[2px] font-bold",
                good ? "text-success" : "text-[color-mix(in_oklab,var(--danger)_70%,#fff)]",
              )}
            >
              <TrendIcon size={14} />
              {formatPercent(trend.value, { sign: true })}
            </span>
            <span className="text-muted">{trend.label}</span>
          </>
        )}
        {note && (
          <span className="bm_tabular rounded-[4px] bg-[color-mix(in_oklab,var(--brand)_20%,transparent)] px-2 py-[2px] font-semibold text-info">
            {note}
          </span>
        )}
      </div>
    </article>
  );
}
