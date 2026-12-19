import { IconPlus } from "@/components/icons";

/**
 * Large empty glass panel with an icon, title and text.
 * Used for pages that are not built yet and for "no data" states.
 * A soft light sits in the middle of the panel, as in the approved design.
 */
export default function EmptyState({ icon: Icon, title, description, children }) {
  return (
    <section className="bm_glass relative grid min-h-[420px] flex-1 place-items-center overflow-hidden p-8 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,color-mix(in_oklab,var(--brand)_8%,transparent),transparent_65%)] before:content-['']">
      <div className="relative flex max-w-[360px] flex-col items-center text-center">
        {Icon && (
          <div className="relative mb-4" aria-hidden>
            <span className="grid size-10 place-items-center rounded-md border border-[color-mix(in_oklab,var(--brand)_30%,transparent)] bg-[color-mix(in_oklab,var(--brand)_15%,transparent)] text-brand-ink shadow-[0_0_16px_color-mix(in_oklab,var(--brand)_15%,transparent)]">
              <Icon size={20} />
            </span>
            <span className="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-[50%] bg-brand-fill text-white shadow-[0_0_0_2px_var(--surface)]">
              <IconPlus size={10} strokeWidth={3} />
            </span>
          </div>
        )}
        <h2 className="mb-1 text-16 font-semibold tracking-[-0.01em]">{title}</h2>
        {description && <p className="text-[13px] text-muted">{description}</p>}
        {children && <div className="mt-5 flex gap-3">{children}</div>}
      </div>
    </section>
  );
}
