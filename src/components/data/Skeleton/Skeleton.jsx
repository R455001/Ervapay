import { cn } from "@/lib/utils/cn";

/** One shimmering placeholder block. Sizes are any CSS length. */
export function Skeleton({ width = "100%", height = 14, radius, className }) {
  return (
    <span
      className={cn(
        "block max-w-full shrink-0 animate-shimmer rounded-[6px] [background:linear-gradient(90deg,transparent_0%,color-mix(in_oklab,var(--text)_8%,transparent)_50%,transparent_100%)_0_0/200%_100%,color-mix(in_oklab,var(--text)_6%,transparent)] motion-reduce:animate-none",
        className,
      )}
      style={{ width, height, borderRadius: radius }}
      aria-hidden
    />
  );
}

function Panel({ children, className }) {
  return <div className={cn("bm_glass flex flex-col gap-3 p-5", className)}>{children}</div>;
}

function Lines({ rows = 3 }) {
  return (
    <div className="mt-2 flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} width={`${90 - i * 15}%`} />
      ))}
    </div>
  );
}

function Kpis() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[var(--shell-gap)]">
      {Array.from({ length: 4 }, (_, i) => (
        <Panel key={i}>
          <Skeleton width="45%" height={12} />
          <Skeleton width="70%" height={26} />
          <Skeleton width="55%" height={12} />
        </Panel>
      ))}
    </div>
  );
}

function TableRows({ rows = 6 }) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-t border-line py-3">
          <Skeleton width={36} height={36} radius="var(--radius-md)" />
          <span className="flex flex-1 flex-col gap-[6px]">
            <Skeleton width="50%" />
            <Skeleton width="30%" height={10} />
          </span>
          <Skeleton width={80} />
        </div>
      ))}
    </div>
  );
}

/**
 * Placeholder for a whole page while its data loads (route loading.js and
 * the "Loading" demo state). variant: "dashboard" | "wallet" | "cards" | "list".
 */
export default function PageSkeleton({ variant = "list" }) {
  return (
    <div className="flex flex-col gap-[var(--shell-gap)]" aria-busy="true">
      <span className="bm_sr_only" role="status">
        Loading…
      </span>
      {variant === "dashboard" && (
        <>
          <Kpis />
          <div className="grid gap-[var(--shell-gap)] lg:grid-cols-[2fr_1fr]">
            <Panel className="min-h-[240px]">
              <Skeleton width="40%" height={28} />
              <Lines />
            </Panel>
            <Panel className="min-h-[240px]">
              <Skeleton width="50%" height={16} />
              <Skeleton width={140} height={140} radius="50%" className="mt-4 self-center" />
            </Panel>
          </div>
          <Panel>
            <Skeleton width="30%" height={16} />
            <TableRows rows={4} />
          </Panel>
        </>
      )}
      {variant === "wallet" && (
        <>
          <Panel className="min-h-[240px]">
            <Skeleton width="20%" height={12} />
            <Skeleton width="35%" height={40} />
            <Lines rows={2} />
          </Panel>
          <Panel>
            <Lines rows={4} />
          </Panel>
        </>
      )}
      {variant === "cards" && (
        <>
          <Panel>
            <Skeleton height={40} radius="var(--radius-md)" />
          </Panel>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[var(--shell-gap)]">
            {Array.from({ length: 6 }, (_, i) => (
              <Panel key={i}>
                <Skeleton height={150} radius="var(--radius-md)" />
                <Skeleton width="60%" />
                <Skeleton height={6} />
              </Panel>
            ))}
          </div>
        </>
      )}
      {variant === "list" && (
        <Panel>
          <Skeleton height={40} radius="var(--radius-md)" />
          <TableRows />
        </Panel>
      )}
    </div>
  );
}
