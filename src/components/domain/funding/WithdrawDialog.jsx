"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import BankSelect from "@/components/ui/BankSelect/BankSelect";
import TextInput from "@/components/ui/TextInput/TextInput";
import Callout from "@/components/ui/Callout/Callout";
import SummaryList from "@/components/data/SummaryList/SummaryList";
import { Skeleton } from "@/components/data/Skeleton/Skeleton";
import { IconInfo } from "@/components/icons";
import { withdrawAction } from "@/lib/demo/actions/money";
import { WITHDRAW, amountError } from "@/lib/money";
import { formatMoney } from "@/lib/utils/format";
import { newTransferKey, useTransferOptions } from "./useTransferOptions";
import styles from "./funding.module.css";

const arrivalText = (iso) =>
  iso
    ? `Expected ${new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}`
    : WITHDRAW.arrival;

/**
 * Withdraw (C4): wallet → linked bank by ACH (Stripe Treasury OutboundTransfer).
 * Banks and the available balance load fresh each time it opens; the server
 * checks the balance again.
 */
export default function WithdrawDialog({ trigger }) {
  const [open, setOpen] = useState(false);
  const [options, load] = useTransferOptions("out");
  const [key, setKey] = useState(null);
  const banks = options.status === "ready" ? options.banks.filter((b) => b.status === "active") : [];
  const available = options.status === "ready" ? options.available : 0;

  const schema = z.object({
    bankId: z.string({ error: "Choose a bank" }).nullable().refine(Boolean, "Choose a bank"),
    amount: z
      .number()
      .nullable()
      .superRefine((v, ctx) => {
        const error = amountError(v, { ...WITHDRAW, label: "A withdrawal", available });
        if (error) ctx.addIssue({ code: "custom", message: error });
      }),
    note: z.string().max(140, "Keep the note under 140 characters").optional(),
  });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { bankId: null, amount: null, note: "" },
  });
  const amount = useWatch({ control, name: "amount" }) ?? 0;

  async function onOpenChange(next) {
    setOpen(next);
    if (!next) return reset();
    setKey(newTransferKey());
    const res = await load();
    const active = res.banks?.filter((b) => b.status === "active") ?? [];
    setValue("bankId", (active.find((b) => b.isDefault) ?? active[0])?.id ?? null);
  }

  async function onSubmit(values) {
    const res = await withdrawAction({ bankId: values.bankId, amount: values.amount, note: values.note, key });
    if (res.error) {
      setKey(newTransferKey());
      toast.error(res.error);
      return;
    }
    const bank = banks.find((b) => b.id === values.bankId);
    toast.success(`${formatMoney(values.amount)} withdrawal started`, {
      description: `To ${bank?.bank} •••• ${bank?.last4} · ${arrivalText(res.expectedArrival)}`,
    });
    setOpen(false);
    reset();
  }

  const ready = options.status === "ready" && options.walletOpen && banks.length > 0;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      title="Withdraw funds"
      description="Send money from your BizzMoney wallet to a linked bank."
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          <ModalClose>
            <Button variant="ghost">Cancel</Button>
          </ModalClose>
          <Button type="submit" loading={isSubmitting} disabled={!ready}>
            {amount ? `Withdraw ${formatMoney(amount, { decimals: amount % 1 ? 2 : 0 })}` : "Withdraw"}
          </Button>
        </>
      }
    >
      {options.status === "loading" || options.status === "idle" ? (
        <div className={styles.loading} aria-busy="true" aria-label="Loading your banks">
          <Skeleton height={44} />
          <Skeleton height={44} />
          <Skeleton height={120} />
        </div>
      ) : options.status === "error" ? (
        <Callout tone="warning">{options.error}</Callout>
      ) : !options.walletOpen ? (
        <Callout>Your wallet opens once your business is verified.</Callout>
      ) : !banks.length ? (
        <div className={styles.needBank}>
          <Callout>Link a bank to withdraw to. Withdrawals go only to banks you&apos;ve linked.</Callout>
          <Button href="/wallet/banks" variant="secondary" size="sm">
            Link a bank
          </Button>
        </div>
      ) : (
        <>
          <Field label="To bank" error={errors.bankId?.message}>
            {(a11y) => (
              <Controller
                control={control}
                name="bankId"
                render={({ field }) => (
                  <BankSelect
                    {...a11y}
                    banks={banks}
                    value={field.value ?? undefined}
                    onChange={field.onChange}
                    meta={(b) => `${b.account} · Verified`}
                  />
                )}
              />
            )}
          </Field>

          <Field
            label="Amount"
            aside={<span className="bm_tabular">Available: {formatMoney(available)}</span>}
            error={errors.amount?.message}
          >
            {(a11y) => (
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
                    action={
                      <button
                        type="button"
                        className={styles.max}
                        onClick={() => setValue("amount", Math.min(available, WITHDRAW.max), { shouldValidate: true })}
                      >
                        Max
                      </button>
                    }
                  />
                )}
              />
            )}
          </Field>

          <Field label="Note (optional)" error={errors.note?.message}>
            {(a11y) => (
              <TextInput {...a11y} {...register("note")} placeholder="e.g. Q4 contractor payroll" maxLength={140} />
            )}
          </Field>

          <SummaryList
            label="Summary"
            rows={[
              { label: "Amount", value: formatMoney(amount) },
              { label: "Fee", value: formatMoney(0), tone: "success" },
              { label: "Arrives", value: WITHDRAW.arrival },
              { label: "Total debited", value: formatMoney(amount), total: true },
            ]}
          />

          <Callout tone="warning" icon={IconInfo}>
            {WITHDRAW.cutoffNotice}
          </Callout>
        </>
      )}
    </Modal>
  );
}
