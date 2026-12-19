"use client";

import { useCallback, useState } from "react";
import { transferOptionsAction } from "@/lib/demo/actions/money";

/**
 * Banks + available balance for the Add funds ("in") / Withdraw ("out")
 * dialogs, loaded fresh each time the dialog opens (call `load` from the
 * open handler). state.status: idle | loading | ready | error.
 */
export function useTransferOptions(kind) {
  const [state, setState] = useState({ status: "idle" });
  const load = useCallback(async () => {
    setState({ status: "loading" });
    const res = await transferOptionsAction(kind);
    const next = res.error ? { status: "error", error: res.error } : { status: "ready", ...res };
    setState(next);
    return next;
  }, [kind]);
  return [state, load];
}

/** A fresh idempotency key: one per attempt, so a double-click is one transfer. */
export const newTransferKey = () => crypto.randomUUID();
