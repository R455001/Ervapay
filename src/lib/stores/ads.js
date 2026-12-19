"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Campaigns built in this browser tab (demo). The Campaigns list shows them
 * on top of the synced ones. BE-5: saved through the ads API instead.
 */
export const useBuiltCampaigns = create(
  persist(
    (set) => ({
      built: [],
      save: (campaign) => set((s) => ({ built: [campaign, ...s.built.filter((c) => c.id !== campaign.id)] })),
    }),
    { name: "bm-built-campaigns", storage: createJSONStorage(() => window.sessionStorage) },
  ),
);
