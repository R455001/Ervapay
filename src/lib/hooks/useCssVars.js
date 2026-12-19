"use client";

import { useSyncExternalStore } from "react";

/**
 * Reads CSS custom properties (e.g. "--chart-1") as resolved colors, for
 * places that cannot use var() directly — SVG attributes set by Recharts.
 * The server render uses `fallbacks`; the browser reads the live theme, so
 * a business's branding reaches the charts too.
 *
 *   const [spend, deposits] = useCssVars(["--chart-1", "--chart-2"], ["#0075ff", "#0ea5c9"]);
 */
export function useCssVars(names, fallbacks) {
  const key = useSyncExternalStore(
    subscribe,
    () => names.map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()).join("|"),
    () => fallbacks.join("|"),
  );
  return key.split("|").map((value, i) => value || fallbacks[i]);
}

// Theme changes come from a class/style change on <html>; re-read then.
function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  return () => observer.disconnect();
}
