import { extendTailwindMerge } from "tailwind-merge";

/**
 * Joins class names; when two Tailwind classes set the same thing, the later
 * one wins (so a `className` prop overrides a component's own classes).
 * Knows our theme names from src/styles/app.css (text-12 is a size, text-fg a color).
 *   cn("px-3 text-12", isActive && "text-fg", className)
 */
const twMerge = extendTailwindMerge({
  // Our text-12 … text-40 set font-size only (src/styles/app.css), so they
  // must not drop a leading-* class the way Tailwind's text-sm would.
  override: {
    conflictingClassGroups: { "font-size": [] },
  },
  extend: {
    theme: {
      color: [
        "brand",
        "brand-fill",
        "brand-ink",
        "brand-hover",
        "brand-soft",
        "bg",
        "sidebar",
        "surface",
        "fg",
        "muted",
        "line",
        "line-strong",
        "overlay",
        "success",
        "danger",
        "warning",
        "info",
        "chart-1",
        "chart-2",
        "chart-3",
        "chart-4",
        "chart-grid",
        "chart-track",
      ],
      text: ["12", "14", "16", "18", "24", "32", "40"],
      radius: ["sm", "md", "sub", "lg"],
      shadow: ["panel", "glow"],
    },
  },
});

export function cn(...classes) {
  return twMerge(classes.flat(Infinity).filter(Boolean).join(" "));
}
