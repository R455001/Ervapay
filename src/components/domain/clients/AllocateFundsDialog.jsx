"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import { IconBank, IconStore, IconTransactions } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import funding from "@/components/domain/funding/funding.module.css";
import styles from "./clients.module.css";

const QUICK = [1000, 5000, 10000];

/**
 * E4 — move money between the agency wallet and one client's wallet.
 * "Take back" is capped at the client's balance; "Add" at the agency's.
 * BE-4: a ledger transfer between the two sub-accounts (instant).
 */
export default function AllocateFundsDialog({ client, agency, open, onOpenChange, onAllocate }) {
  const schema = z
    .object({
      direction: z.enum(["add", "take"]),
      amount: z.number({ error: "Enter an amount" }).nullable(),
      note: z.string().trim().max(80, "Keep the note under 80 characters").optional(),
    })
    .superRefine((v, ctx) => {
      const max = v.direction === "add" ? agency.walletAvailable : client.wallet;
      if (!(v.amount > 0)) ctx.addIssue({ code: "custom", path: ["amount"], message: "Enter an amount" });
      else if (v.amount > max)
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message:
            v.direction === "add"
              ? `Your agency wallet has ${formatMoney(max)} available`
              : `${client.name} has ${formatMoney(max)} to take back`,
        });
    });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { direction: "add", amount: 5000, note: "" } });
  const [direction, amount] = useWatch({ control, name: ["direction", "amount"] });

  const move = direction === "add" ? amount || 0 : -(amount || 0);
  const max = direction === "add" ? agency.walletAvailable : client.wallet;
  const label = formatMoney(amount || 0);

  async function submit(values) {
    await new Promise((r) => setTimeout(r, 400)); // BE-4: ledger transfer
    onAllocate(values);
    reset();
  }

  return (
    <Modal
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
      title={`Allocate funds to ${client.name}`}
      description="Move money between your agency wallet and this client's wallet."
      as="form"
      onSubmit={handleSubmit(submit)}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" loading={isSubmitting}>
            {direction === "add" ? `Allocate ${label}` : `Take back ${label}`}
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <Controller
          control={control}
          name="direction"
          render={({ field }) => (
            <SegmentedControl
              label="Direction"
              value={field.value}
              onChange={(v) => v && field.onChange(v)}
              options={[
                { value: "add", label: "Add to client" },
                { value: "take", label: "Take back to agency" },
              ]}
            />
          )}
        />
        <Field label="Amount" aside={`Max ${formatMoney(max)}`} error={errors.amount?.message}>
          {(a11y) => (
            <>
              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <AmountInput
                    {...a11y}
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <div className={funding.chips} role="group" aria-label="Quick amounts">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={`bm_tabular ${funding.chip}`}
                    aria-pressed={amount === q}
                    onClick={() => setValue("amount", q, { shouldValidate: true })}
                  >
                    {formatMoney(q, { decimals: 0 })}
                  </button>
                ))}
                <button type="button" className={funding.chip} onClick={() => setFocus("amount")}>
                  Custom
                </button>
              </div>
            </>
          )}
        </Field>

        <div className={styles.box}>
          <p className={styles.boxTitle}>Balance after</p>
          <div className={styles.impact}>
            <div className={styles.impactRow}>
              <span className={styles.impactIcon} aria-hidden>
                <IconBank size={16} />
              </span>
              <span className={styles.impactLabel}>Agency wallet</span>
              <span className={`bm_tabular ${styles.impactValue}`}>
                <span className="bm_text_muted">{formatMoney(agency.walletAvailable)} → </span>
                <strong data-up={move < 0 || undefined}>{formatMoney(agency.walletAvailable - move)}</strong>
              </span>
            </div>
            <div className={styles.impactRow}>
              <span className={styles.impactIcon} aria-hidden>
                <IconStore size={16} />
              </span>
              <span className={styles.impactLabel}>{client.name}</span>
              <span className={`bm_tabular ${styles.impactValue}`}>
                <span className="bm_text_muted">{formatMoney(client.wallet)} → </span>
                <strong data-up={move > 0 || undefined}>{formatMoney(client.wallet + move)}</strong>
              </span>
            </div>
          </div>
        </div>

        <Field label="Note (optional)" error={errors.note?.message}>
          {(a11y) => <TextInput {...a11y} {...register("note")} placeholder="e.g. Q4 holiday budget" />}
        </Field>
        <p className={styles.note}>
          <IconTransactions size={14} /> Moves are instant and show in both wallets.
        </p>
      </div>
    </Modal>
  );
}
