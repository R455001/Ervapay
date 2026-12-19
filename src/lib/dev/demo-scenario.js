"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useClientReady } from "@/lib/hooks/useClientReady";

/**
 * TEMPORARY (demo data only) — lets anyone review each page as a brand-new
 * account, while loading, or after a failed load. Kept for this browser tab.
 * Remove with the demo data once the backend (Part B) is live: then the
 * states come from real queries (TanStack Query isLoading / error / empty).
 */
export const DEMO_SCENARIOS = [
  { value: "live", label: "Live data" },
  { value: "empty", label: "New account" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

export const useDemoScenarioStore = create(
  persist((set) => ({ scenario: "live", setScenario: (scenario) => set({ scenario }) }), {
    name: "bm-demo-scenario",
    storage: createJSONStorage(() => window.sessionStorage),
  }),
);

/** The chosen scenario — "live" during the server render and hydration. */
export function useDemoScenario() {
  const ready = useClientReady();
  const scenario = useDemoScenarioStore((s) => s.scenario);
  return ready ? scenario : "live";
}
