import { cn } from "@/lib/utils/cn";

/**
 * Glass card with an optional header.
 *   title     card title (h2)
 *   eyebrow   small uppercase line under the title
 *   description  sentence under the title (normal case), e.g. what a settings card does
 *   meta      inline element after the title (e.g. a green "+5.5%")
 *   actions   right side of the header (buttons, filters, links)
 */
export default function Panel({
  title,
  eyebrow,
  description,
  meta,
  actions,
  as: Tag = "section",
  className,
  children,
  ...props
}) {
  const hasHeader = title || actions;
  return (
    <Tag className={cn("bm_glass relative flex min-w-0 flex-col p-5 md:p-6", className)} {...props}>
      {hasHeader && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-18 font-bold tracking-[-0.01em]">{title}</h2>
                {meta}
              </div>
            )}
            {eyebrow && (
              <p className="mt-[2px] text-12 font-semibold tracking-[0.06em] text-muted uppercase">{eyebrow}</p>
            )}
            {description && <p className="mt-[2px] text-[13px] text-muted">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}
