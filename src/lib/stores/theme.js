"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/theme/theme";

/**
 * The saved workspace theme (Settings → Branding). Kept in this browser for
 * the demo; ThemeScript applies it before the first paint.
 * BE-1: saved on the business record and rendered by the server instead.
 *   logos: { dark, light } — data URLs of small images (SVG / PNG / JPG / WebP)
 */
const empty = { colors: DEFAULT_THEME, logos: { dark: null, light: null }, savedAt: null };

export const useTheme = create(
  persist(
    (set) => ({
      ...empty,
      save: (colors, logos) => set({ colors, logos, savedAt: Date.now() }),
      reset: () => set({ ...empty, savedAt: Date.now() }),
    }),
    { name: THEME_STORAGE_KEY, storage: createJSONStorage(() => window.localStorage) },
  ),
);
