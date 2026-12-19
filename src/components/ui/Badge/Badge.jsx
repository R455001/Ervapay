import { cn } from "@/lib/utils/cn";

const TONES = {
  neutral: "text-fg bg-[color-mix(in_oklab,var(--text)_7%,transparent)]",
  success: "text-success bg-[color-mix(in_oklab,var(--success)_18%,transparent)]",
  warning: "text-warning bg-[color-mix(in_oklab,var(--warning)_18%,transparent)]",
  danger: "text-[color-mix(in_oklab,var(--danger)_70%,#fff)] bg-[color-mix(in_oklab,var(--danger)_20%,transparent)]",
  info: "text-info bg-[color-mix(in_oklab,var(--brand)_20%,transparent)]",
  brand: "text-[color-mix(in_oklab,var(--brand)_55%,#fff)] bg-[color-mix(in_oklab,var(--brand)_22%,transparent)]",
};

/**
 * Badge — small pill for statuses and categories.
 * tone: "success" | "warning" | "danger" | "info" | "neutral" | "brand"
 * dot:  show a leading dot (statuses); off for plain category tags.
 * Color is never the only signal: the text always names the state.
 */
export default function Badge({ tone = "neutral", dot = false, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[6px] rounded-[6px] px-2 py-[2px] text-12 leading-normal font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="size-[6px] rounded-[50%] bg-current" aria-hidden />}
      {children}
    </span>
  );
}

const STATUS = {
  pending: { tone: "info", label: "Pending" },
  processing: { tone: "info", label: "Processing" },
  returned: { tone: "danger", label: "Returned" },
  cleared: { tone: "success", label: "Cleared" },
  completed: { tone: "success", label: "Completed" },
  settled: { tone: "neutral", label: "Settled" },
  allocated: { tone: "brand", label: "Allocated" },
  failed: { tone: "danger", label: "Failed" },
  frozen: { tone: "neutral", label: "Frozen" },
  cancelled: { tone: "neutral", label: "Cancelled" },
  active: { tone: "success", label: "Active" },
  declined: { tone: "danger", label: "Declined" },
  // A card waiting for its cardholder to accept Stripe's terms (BE-3c).
  awaiting: { tone: "warning", label: "Awaiting cardholder" },
};

/** Badge for a transaction / ledger status key, e.g. <StatusBadge status="cleared" /> */
export function StatusBadge({ status, className }) {
  const { tone, label } = STATUS[status] ?? { tone: "neutral", label: status };
  return (
    <Badge tone={tone} dot className={className}>
      {label}
    </Badge>
  );
}
