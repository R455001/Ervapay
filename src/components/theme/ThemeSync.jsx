"use client";

import { useEffect } from "react";
import { THEME_TOKENS, cssVar, isHex } from "@/lib/theme/theme";
import { useTheme } from "@/lib/stores/theme";

/** Keeps the page's CSS variables in step with the saved theme (after Save / Reset). */
export default function ThemeSync() {
  const colors = useTheme((s) => s.colors);

  useEffect(() => {
    const root = document.documentElement.style;
    for (const { key } of THEME_TOKENS) {
      if (isHex(colors[key])) root.setProperty(cssVar(key), colors[key]);
    }
  }, [colors]);

  return null;
}
