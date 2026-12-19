import Link from "next/link";
import { cn } from "@/lib/utils/cn";

const BASE =
  "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap border border-transparent rounded-md " +
  "[-webkit-tap-highlight-color:transparent] transition-[background-color,border-color,box-shadow,opacity] duration-200 ease-[ease] " +
  "disabled:opacity-50 [&:active:not(:disabled)]:[transform:scale(0.98)]";

const SIZES = {
  sm: "min-h-8 px-3 text-12",
  md: "min-h-10 px-5 text-14",
  lg: "min-h-12 px-6 text-16",
};

const VARIANTS = {
  primary:
    "text-white bg-brand-fill shadow-[0_4px_14px_color-mix(in_oklab,var(--brand)_45%,transparent)] " +
    "[&:hover:not(:disabled)]:bg-brand-hover [&:hover:not(:disabled)]:shadow-glow",
  secondary:
    "text-fg bg-[color-mix(in_oklab,var(--text)_8%,transparent)] border-line " +
    "[&:hover:not(:disabled)]:bg-[color-mix(in_oklab,var(--text)_14%,transparent)]",
  ghost: "text-muted bg-transparent [&:hover:not(:disabled)]:text-fg [&:hover:not(:disabled)]:bg-brand-soft",
  danger: "text-white bg-danger [&:hover:not(:disabled)]:bg-[color-mix(in_oklab,var(--danger)_85%,#fff)]",
};

/**
 * Button — renders a <button>, or a Next <Link> when `href` is given.
 *
 * variant: "primary" | "secondary" | "ghost" | "danger"
 * size:    "sm" | "md" | "lg"
 * icon / iconRight: an icon element from @/components/icons
 * loading: shows a spinner and disables the button
 */
export default function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  disabled,
  href,
  className,
  children,
  type = "button",
  ...props
}) {
  const classes = cn(BASE, SIZES[size], VARIANTS[variant], className);
  const content = (
    <>
      {loading ? (
        <span
          className="size-[1em] animate-spin-fast rounded-[50%] border-2 border-current border-r-transparent"
          aria-hidden
        />
      ) : (
        icon
      )}
      {children && <span>{children}</span>}
      {!loading && iconRight}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </button>
  );
}
