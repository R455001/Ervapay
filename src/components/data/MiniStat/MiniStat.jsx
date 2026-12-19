import { cn } from "@/lib/utils/cn";

const ICON_TONES = {
  brand:
    "text-brand-ink bg-[color-mix(in_oklab,var(--brand)_15%,transparent)] border-[color-mix(in_oklab,var(--brand)_20%,transparent)]",
  info: "text-info bg-[color-mix(in_oklab,var(--info)_15%,transparent)] border-[color-mix(in_oklab,var(--info)_20%,transparent)]",
  success:
    "text-success bg-[color-mix(in_oklab,var(--success)_15%,transparent)] border-[color-mix(in_oklab,var(--success)_20%,transparent)]",
};
const TEXT_TONES = { default: "text-fg", muted: "text-muted", success: "text-success" };

/**
 * Small inset stat inside a panel.
 *   size "sm": label + value (18px)        — e.g. Cards utilization grid
 *   size "lg": icon + label + value (24px) + helper — e.g. Wallet sub-metrics
 *   tone  icon tint: "brand" | "info" | "success"
 *   valueTone / helperTone: "default" | "muted" | "success"
 */
export default function MiniStat({
  label,
  value,
  helper,
  icon: Icon,
  tone = "brand",
  size = "sm",
  valueTone = "default",
  helperTone = "muted",
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-start gap-4 rounded-md border border-[color-mix(in_oklab,var(--text)_5%,transparent)] bg-[color-mix(in_oklab,var(--text)_3%,transparent)] transition-[background-color] duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--text)_5%,transparent)]",
        size === "lg" ? "p-4" : "p-3",
      )}
    >
      {Icon && (
        <span
          className={cn("grid size-10 shrink-0 place-items-center rounded-md border", ICON_TONES[tone])}
          aria-hidden
        >
          <Icon size={20} />
        </span>
      )}
      <div className="flex min-w-0 flex-col">
        <p className="text-12 font-semibold tracking-[0.06em] text-muted uppercase">{label}</p>
        <p
          className={cn(
            "bm_tabular mt-[2px] leading-[var(--lh-tight)] font-bold tracking-[-0.01em]",
            size === "lg" ? "text-24" : "text-18",
            TEXT_TONES[valueTone],
          )}
        >
          {value}
        </p>
        {helper && <p className={cn("bm_truncate mt-1 text-12", TEXT_TONES[helperTone])}>{helper}</p>}
      </div>
    </div>
  );
}
