"use client";

import { useState } from "react";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import Callout from "@/components/ui/Callout/Callout";
import { IconCheck } from "@/components/icons";
import { CATEGORIES, PERIODS, categoriesError, limitError } from "@/lib/cards";
import styles from "./IssueCardDialog.module.css";

/** "Any" means no restriction, so it can't be combined with other categories. */
export function toggleCategory(categories, cat) {
  if (cat === "Any") return categories.includes("Any") ? [] : ["Any"];
  const rest = categories.filter((c) => c !== "Any");
  return rest.includes(cat) ? rest.filter((c) => c !== cat) : [...rest, cat];
}

/** Change a card's spend limit, period and allowed categories (same rules as Issue card). */
export default function EditLimitsDialog({ card, onSave, onClose }) {
  const [limit, setLimit] = useState(card.limit);
  const [period, setPeriod] = useState(card.period ?? "month");
  const [categories, setCategories] = useState(card.categories ?? ["Advertising"]);
  const [saving, setSaving] = useState(false);

  const limitErr = limitError(limit, { spent: period === card.period ? card.spent : 0 });
  const catErr = categoriesError(categories);
  const changed =
    limit !== card.limit ||
    period !== card.period ||
    [...categories].sort().join() !== [...(card.categories ?? [])].sort().join();

  async function save() {
    setSaving(true);
    try {
      await onSave({ limit, period, categories });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onOpenChange={(v) => !v && !saving && onClose()}
      title={`Edit limits · ${card.nickname}`}
      description={card.last4 !== "••••" ? `•••• ${card.last4}. Changes apply to the next payment.` : undefined}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button disabled={Boolean(limitErr || catErr) || !changed} loading={saving} onClick={save}>
            Save limits
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <Field label="Spend limit" error={limitErr ?? undefined}>
          {(a11y) => <AmountInput {...a11y} value={limit} onChange={setLimit} />}
        </Field>
        <Field label="Limit period">
          {(a11y) => (
            <Select {...a11y} block label="Limit period" value={period} onChange={setPeriod} options={PERIODS} />
          )}
        </Field>
        <Field label="Allowed merchant categories" error={catErr ?? undefined}>
          {() => (
            <div className={styles.chips} role="group" aria-label="Allowed merchant categories">
              {CATEGORIES.map((c) => {
                const on = categories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    className={styles.chip}
                    aria-pressed={on}
                    onClick={() => setCategories((list) => toggleCategory(list, c))}
                  >
                    {on && <IconCheck size={14} strokeWidth={2.6} />}
                    {c}
                  </button>
                );
              })}
            </div>
          )}
        </Field>
        {limit != null && limit < card.limit && (
          <Callout tone="warning">Lowering the limit can stop ads that charge this card.</Callout>
        )}
      </div>
    </Modal>
  );
}
