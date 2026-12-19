import { IconInfo } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

const TONES = {
  info: "text-muted bg-[color-mix(in_oklab,var(--text)_3%,transparent)] border-[color-mix(in_oklab,var(--text)_6%,transparent)]",
  warning:
    "text-warning bg-[color-mix(in_oklab,var(--warning)_8%,transparent)] border-[color-mix(in_oklab,var(--warning)_35%,transparent)]",
};

/** Inline notice. tone: "info" | "warning". Text always says what to do. */
export default function Callout({ tone = "info", icon: Icon = IconInfo, children }) {
  return (
    <p
      className={cn(
        "flex items-start gap-[10px] rounded-md border px-[14px] py-3 text-[13px] leading-[1.55]",
        TONES[tone],
      )}
      role={tone === "warning" ? "note" : undefined}
    >
      <Icon size={16} className={cn("mt-[2px] shrink-0", tone === "info" && "text-brand-ink")} />
      <span>{children}</span>
    </p>
  );
}
