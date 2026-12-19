"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Switch from "@/components/ui/Switch/Switch";
import { IconTransactions } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./AutoReplenishCard.module.css";

/**
 * Auto-replenish (REBUILD_PLAN §0.1): when the client's wallet drops below
 * `below`, top it up to `topUpTo` from the agency wallet.
 * BE-4: a ledger rule checked after every card authorization.
 */
export default function AutoReplenishCard({ client, onSave }) {
  const saved = client.autoReplenish;
  const [draft, setDraft] = useState(saved);
  const dirty = draft.on !== saved.on || draft.below !== saved.below || draft.topUpTo !== saved.topUpTo;
  const error =
    draft.on && !(draft.below > 0)
      ? "Enter the balance that triggers a top-up"
      : draft.on && !(draft.topUpTo > draft.below)
        ? "Top up to an amount above the trigger"
        : null;

  function save() {
    onSave(draft);
    toast.success(draft.on ? "Auto-replenish on" : "Auto-replenish off", {
      description: draft.on
        ? `Below ${formatMoney(draft.below, { decimals: 0 })}, ${client.name} is topped up to ${formatMoney(draft.topUpTo, { decimals: 0 })}.`
        : "Top-ups only happen when you allocate funds.",
    });
  }

  return (
    <section className={`bm_glass ${styles.card}`} aria-labelledby="replenish-title">
      <div className={styles.head}>
        <span className={styles.icon} aria-hidden>
          <IconTransactions size={18} />
        </span>
        <span className={styles.text}>
          <label id="replenish-title" htmlFor="replenish-on" className={styles.title}>
            Auto-replenish wallet
          </label>
          <span className={styles.sub}>
            {saved.on
              ? `On · below ${formatMoney(saved.below, { decimals: 0 })} → ${formatMoney(saved.topUpTo, { decimals: 0 })}`
              : "Off · you top up by hand"}
          </span>
        </span>
        <Switch id="replenish-on" checked={draft.on} onChange={(on) => setDraft((d) => ({ ...d, on }))} />
      </div>

      {draft.on && (
        <div className={styles.fields}>
          <Field label="When balance is below">
            {(a11y) => (
              <AmountInput {...a11y} value={draft.below} onChange={(below) => setDraft((d) => ({ ...d, below }))} />
            )}
          </Field>
          <Field label="Top up to">
            {(a11y) => (
              <AmountInput
                {...a11y}
                value={draft.topUpTo}
                onChange={(topUpTo) => setDraft((d) => ({ ...d, topUpTo }))}
              />
            )}
          </Field>
        </div>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {draft.on && (
        <p className={styles.sub}>Taken from your agency wallet. If it runs low, top-ups pause and you get an alert.</p>
      )}
      {dirty && (
        <div className={styles.actions}>
          <Button variant="ghost" size="sm" onClick={() => setDraft(saved)}>
            Discard
          </Button>
          <Button size="sm" onClick={save} disabled={Boolean(error)}>
            Save
          </Button>
        </div>
      )}
    </section>
  );
}
