"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import BankSelect from "@/components/ui/BankSelect/BankSelect";
import Callout from "@/components/ui/Callout/Callout";
import SummaryList from "@/components/data/SummaryList/SummaryList";
import { Skeleton } from "@/components/data/Skeleton/Skeleton";
import { IconBank, IconTransactions } from "@/components/icons";
import { addFundsAction } from "@/lib/demo/actions/money";
import { FUNDING_METHODS, QUICK_AMOUNTS, amountError } from "@/lib/money";
import { formatMoney } from "@/lib/utils/format";
import { newTransferKey, useTransferOptions } from "./useTransferOptions";
import styles from "./funding.module.css";

const ICONS = { ach: IconBank, wire: IconTransactions };
const methodById = Object.fromEntries(FUNDING_METHODS.map((m) => [m.id, m]));

const schema = z
  .object({
    method: z.enum(FUNDING_METHODS.map((m) => m.id)),
    bankId: z.string().nullable(),
    amount: z.number().nullable(),
  })
  .superRefine(({ method, bankId, amount }, ctx) => {
    const m = methodById[method];
    if (m.source !== "bank") return; // a wire is sent from the agency's own bank
    const error = amountError(amount, m);
    if (error) ctx.addIssue({ code: "custom", path: ["amount"], message: error });
    if (!bankId) ctx.addIssue({ code: "custom", path: ["bankId"], message: "Choose a bank" });
  });

/**
 * Add funds (C3). ACH pulls from a linked bank (Stripe Treasury InboundTransfer);
 * a wire is sent by the agency to the wallet's account details.
 * Banks load fresh each time it opens. `trigger` is the button that opens it.
 */
export default function AddFundsDialog({ trigger }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [options, load] = useTransferOptions("in");
  const [key, setKey] = useState(null);
  const banks = options.status === "ready" ? options.banks.filter((b) => b.status === "active") : [];
  const verifying = options.status === "ready" && options.banks.some((b) => b.status === "verifying");

  const {
    control,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { method: "ach", bankId: null, amount: 5000 },
  });
  const [method, amount] = useWatch({ control, name: ["method", "amount"] });
  const m = methodById[method];

  async function onOpenChange(next) {
    setOpen(next);
    if (!next) return reset();
    setKey(newTransferKey());
    const res = await load();
    const active = res.banks?.filter((b) => b.status === "active") ?? [];
    setValue("bankId", (active.find((b) => b.isDefault) ?? active[0])?.id ?? null);
  }

  async function onSubmit(values) {
    if (m.source === "wire") {
      setOpen(false);
      router.push("/wallet#account-details");
      return;
    }
    const res = await addFundsAction({ bankId: values.bankId, amount: values.amount, key });
    if (res.error) {
      setKey(newTransferKey()); // the next try is a new transfer
      toast.error(res.error);
      return;
    }
    const bank = banks.find((b) => b.id === values.bankId);
    toast.success(`${formatMoney(values.amount)} on its way`, {
      description: `From ${bank?.bank} •••• ${bank?.last4} · ${m.arrival}`,
    });
    setOpen(false);
    reset();
  }

  const ready = options.status === "ready" && options.walletOpen;
  const canSubmit = ready && (m.source === "wire" || banks.length > 0);
  const submitLabel =
    m.source === "wire"
      ? "View wire details"
      : `Add ${amount ? formatMoney(amount, { decimals: amount % 1 ? 2 : 0 }) : "funds"}`;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      title="Add funds"
      description="Choose how to move money into your BizzMoney wallet."
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          <ModalClose>
            <Button variant="ghost">Cancel</Button>
          </ModalClose>
          <Button type="submit" loading={isSubmitting} disabled={!canSubmit}>
            {submitLabel}
          </Button>
        </>
      }
    >
      {options.status === "loading" || options.status === "idle" ? (
        <div className={styles.loading} aria-busy="true" aria-label="Loading your banks">
          <Skeleton height={64} />
          <Skeleton height={64} />
          <Skeleton height={44} />
        </div>
      ) : options.status === "error" ? (
        <Callout tone="warning">{options.error}</Callout>
      ) : !options.walletOpen ? (
        <Callout>Your wallet opens once your business is verified. You can add funds after that.</Callout>
      ) : (
        <>
          <Controller
            control={control}
            name="method"
            render={({ field }) => (
              <ChoiceCards
                label="Funding method"
                value={field.value}
                onChange={field.onChange}
                options={FUNDING_METHODS.map((fm) => ({
                  value: fm.id,
                  label: fm.label,
                  icon: ICONS[fm.id],
                  detail: `${fm.speed} · Free`,
                  detailTone: "success",
                }))}
              />
            )}
          />

          {m.source === "bank" &&
            (banks.length ? (
              <Field label="From bank" error={errors.bankId?.message}>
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
                        meta={(b) => `${b.account} · ${b.rails}`}
                      />
                    )}
                  />
                )}
              </Field>
            ) : (
              <div className={styles.needBank}>
                <Callout>
                  {verifying
                    ? "Confirm the two small deposits on your new bank, then you can pull money from it."
                    : "Link a bank to pull money into your wallet by ACH."}
                </Callout>
                <Button href="/wallet/banks" variant="secondary" size="sm">
                  {verifying ? "Go to banks" : "Link a bank"}
                </Button>
              </div>
            ))}
          {m.source === "wire" && (
            <Callout>
              Send a wire from your bank to your BizzMoney account details. We credit it as soon as it arrives — no fee
              from us.
            </Callout>
          )}

          {m.source === "bank" && banks.length > 0 && (
            <>
              <Field label="Amount" error={errors.amount?.message}>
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
                    <div className={styles.chips} role="group" aria-label="Quick amounts">
                      {QUICK_AMOUNTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          className={`bm_tabular ${styles.chip}`}
                          aria-pressed={amount === q}
                          onClick={() => setValue("amount", q, { shouldValidate: true })}
                        >
                          {formatMoney(q, { decimals: 0 })}
                        </button>
                      ))}
                      <button type="button" className={styles.chip} onClick={() => setFocus("amount")}>
                        Custom
                      </button>
                    </div>
                  </>
                )}
              </Field>

              <SummaryList
                label="Summary"
                rows={[
                  { label: "Amount", value: formatMoney(amount ?? 0) },
                  { label: "Fee", value: `${formatMoney(0)} (free)`, tone: "success" },
                  { label: "Expected arrival", value: m.arrival },
                  { label: "You'll receive", value: formatMoney(amount ?? 0), total: true },
                ]}
              />
            </>
          )}
        </>
      )}
    </Modal>
  );
}
