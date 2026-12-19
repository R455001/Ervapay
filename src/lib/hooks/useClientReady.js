"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
/**
 * false during the server render and hydration, true after. Forms wait for it
 * so the saved draft (only in the browser) never causes a hydration mismatch.
 */
export const useClientReady = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
