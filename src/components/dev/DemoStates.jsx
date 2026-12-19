"use client";

import { Fragment } from "react";
import ErrorState from "@/components/data/ErrorState/ErrorState";
import { useDemoScenario, useDemoScenarioStore } from "@/lib/dev/demo-scenario";

/**
 * TEMPORARY — shows a page's empty / loading / error state on demand
 * (see DemoStateSwitcher). Server pages pass the other states as elements.
 *   <DemoStates empty={<CardsView initialCards={[]} />} skeleton={<PageSkeleton variant="cards" />}>
 */
export default function DemoStates({ empty, skeleton, errorTitle, children }) {
  const scenario = useDemoScenario();
  const setScenario = useDemoScenarioStore((s) => s.setScenario);

  // Keys make React mount a fresh tree per state, so views that copy props
  // into state (e.g. BanksManager's banks) don't keep the live data.
  if (scenario === "loading") return <Fragment key="loading">{skeleton}</Fragment>;
  if (scenario === "error")
    return <ErrorState key="error" title={errorTitle} onRetry={() => setScenario("live")} reference="DEMO-500" />;
  if (scenario === "empty" && empty) return <Fragment key="empty">{empty}</Fragment>;
  return <Fragment key="live">{children}</Fragment>;
}
