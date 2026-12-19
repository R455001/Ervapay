"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import { formatMoney } from "@/lib/utils/format";
import styles from "./client-pages.module.css";

const MAX = 50000;
const schema = z.object({
  amount: z
    .number({ error: "Enter an amount" })
    .nullable()
    .refine((v) => v > 0, "Enter an amount")
    .refine((v) => !v || v <= MAX, `Ask for up to ${formatMoney(MAX, { decimals: 0 })} at a time`),
  when: z.string().min(1, "Choose when you need it"),
  reason: z.string().trim().min(3, "Tell your agency what it's for").max(120, "Keep it under 120 characters"),
});

/** The client asks its agency for money; the agency approves by allocating (BE-4: request record + email). */
export default function RequestFundsDialog({ agencyName, trigger, onSent }) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { amount: null, when: "", reason: "" } });

  async function submit(values) {
    await new Promise((r) => setTimeout(r, 400));
    onSent(values);
    reset();
  }

  return (
    <Modal
      trigger={trigger}
      title={`Request funds from ${agencyName}`}
      description="They get a notification and add the money to your wallet."
      as="form"
      onSubmit={handleSubmit(submit)}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" loading={isSubmitting}>
            Send request
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <Field label="Amount" error={errors.amount?.message}>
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
                />
              )}
            />
          )}
        </Field>
        <Field label="Needed by" error={errors.when?.message}>
          {(a11y) => (
            <Controller
              control={control}
              name="when"
              render={({ field }) => (
                <Select
                  {...a11y}
                  block
                  label="Needed by"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Choose"
                  options={[
                    { value: "today", label: "Today" },
                    { value: "week", label: "This week" },
                    { value: "next", label: "Next week" },
                  ]}
                />
              )}
            />
          )}
        </Field>
        <Field label="What it's for" error={errors.reason?.message}>
          {(a11y) => <TextInput {...a11y} {...register("reason")} placeholder="e.g. Black Friday campaigns on Meta" />}
        </Field>
      </div>
    </Modal>
  );
}
