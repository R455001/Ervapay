"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { RadioGroup } from "radix-ui";
import { toast } from "sonner";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import SummaryList from "@/components/data/SummaryList/SummaryList";
import Callout from "@/components/ui/Callout/Callout";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import { IconCheck, IconPlus } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import { CARD_LIMIT, CATEGORIES, PERIODS, categoriesError } from "@/lib/cards";
import { issueCardAction } from "@/lib/demo/actions/cards";
import { toggleCategory } from "./EditLimitsDialog";
import CardFace, { CARD_COLORS } from "./CardFace";
import styles from "./IssueCardDialog.module.css";

const COLOR_NAMES = {
  blue: "Blue",
  teal: "Teal",
  violet: "Violet",
  coral: "Coral",
  graphite: "Graphite",
  ocean: "Ocean",
};

const schema = z.object({
  nickname: z.string().trim().min(2, "Give the card a name").max(40, "Keep it under 40 characters"),
  holderId: z.string(),
  limit: z
    .number({ error: "Enter a limit" })
    .nullable()
    .refine((v) => v != null, "Enter a limit")
    .refine((v) => v == null || v >= CARD_LIMIT.min, `Minimum limit is $${CARD_LIMIT.min}`)
    .refine((v) => v == null || v <= CARD_LIMIT.max, `Maximum limit is $${CARD_LIMIT.max.toLocaleString("en-US")}`),
  period: z.enum(["day", "month", "lifetime"]),
  categories: z.array(z.string()).superRefine((v, ctx) => {
    const message = categoriesError(v);
    if (message) ctx.addIssue({ code: "custom", message });
  }),
  color: z.enum(CARD_COLORS),
  acceptTerms: z.boolean(),
});

/**
 * Issue virtual card (C7, BE-3c). The card is live in Stripe right away when
 * its holder already accepted Stripe's cardholder terms — or is you and
 * accepts here. Anyone else accepts on their own Cards page first.
 * `submit` replaces the server action (client cards stay demo until BE-4).
 */
export default function IssueCardDialog({ team, me, ready, trigger, submit = issueCardAction }) {
  const [open, setOpen] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nickname: "",
      holderId: (team.find((p) => p.id === me) ?? team[0])?.id ?? "",
      limit: 5000,
      period: "month",
      categories: ["Advertising"],
      color: "blue",
      acceptTerms: false,
    },
  });
  const [nickname, holderId, limit, period, categories, color, acceptTerms] = useWatch({
    control,
    name: ["nickname", "holderId", "limit", "period", "categories", "color", "acceptTerms"],
  });
  const holder = team.find((p) => p.id === holderId);
  const forMe = holderId === me;
  const goesLive = holder?.isCardholder || (forMe && acceptTerms);

  async function onSubmit(values) {
    const res = await submit({ ...values, acceptTerms: forMe && values.acceptTerms });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    const name = values.nickname.trim();
    if (res.live)
      toast.success(`${name} is ready`, { description: `Card ending ${res.last4} can be used online right away.` });
    else
      toast.success(`${name} is waiting for ${res.holderName}`, {
        description: "It goes live once they accept the cardholder terms on their Cards page.",
      });
    setOpen(false);
    reset();
  }

  const periodLabel = PERIODS.find((p) => p.value === period)?.label.toLowerCase();

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
      trigger={trigger}
      size="lg"
      title="Issue virtual card"
      description="Set who uses it, how much they can spend and where."
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <>
          <span className={styles.footNote}>No fee to issue. Freeze or cancel anytime.</span>
          <ModalClose>
            <Button variant="ghost">Cancel</Button>
          </ModalClose>
          <Button type="submit" icon={<IconPlus size={18} />} loading={isSubmitting} disabled={!ready}>
            Issue card
          </Button>
        </>
      }
    >
      <div className={styles.layout}>
        <div className={styles.form}>
          <Field label="Card nickname" error={errors.nickname?.message}>
            {(a11y) => (
              <TextInput {...a11y} {...register("nickname")} placeholder="e.g. Meta Ads – Q4" maxLength={40} />
            )}
          </Field>

          <Field label="Cardholder">
            {() => (
              <Controller
                control={control}
                name="holderId"
                render={({ field }) => (
                  <Select
                    label="Cardholder"
                    value={field.value}
                    onChange={field.onChange}
                    options={team.map((p) => ({ value: p.id, label: `${p.name} · ${p.team}` }))}
                  />
                )}
              />
            )}
          </Field>

          <Field label="Spend limit" error={errors.limit?.message}>
            {(a11y) => (
              <div className={styles.limitRow}>
                <Controller
                  control={control}
                  name="limit"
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
                <Controller
                  control={control}
                  name="period"
                  render={({ field }) => (
                    <SegmentedControl
                      label="Limit period"
                      options={PERIODS}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            )}
          </Field>

          <Field label="Allowed merchant categories" error={errors.categories?.message}>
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
                      onClick={() => setValue("categories", toggleCategory(categories, c), { shouldValidate: true })}
                    >
                      {on && <IconCheck size={14} strokeWidth={2.6} />}
                      {c}
                    </button>
                  );
                })}
              </div>
            )}
          </Field>

          <Field label="Card color">
            {() => (
              <Controller
                control={control}
                name="color"
                render={({ field }) => (
                  <RadioGroup.Root
                    className={styles.swatches}
                    value={field.value}
                    onValueChange={field.onChange}
                    aria-label="Card color"
                    orientation="horizontal"
                  >
                    {CARD_COLORS.map((c) => (
                      <RadioGroup.Item
                        key={c}
                        value={c}
                        className={styles.swatch}
                        data-color={c}
                        aria-label={COLOR_NAMES[c]}
                      />
                    ))}
                  </RadioGroup.Root>
                )}
              />
            )}
          </Field>

          {!ready ? (
            <Callout>Cards open with your wallet, once your business is verified and Stripe switches cards on.</Callout>
          ) : holder && !holder.isCardholder && forMe ? (
            <Controller
              control={control}
              name="acceptTerms"
              render={({ field }) => (
                <Checkbox checked={field.value} onChange={field.onChange}>
                  I accept the Stripe Issuing cardholder terms for my own cards. Recorded with today&apos;s date and my
                  IP address.
                </Checkbox>
              )}
            />
          ) : holder && !holder.isCardholder ? (
            <Callout>
              {holder.name} accepts Stripe&apos;s cardholder terms on their Cards page before this card works.
            </Callout>
          ) : null}
        </div>

        <aside className={styles.preview} aria-label="Card preview">
          <p className={styles.previewLabel}>Preview</p>
          <CardFace
            label={nickname?.trim() || "New card"}
            holder={holder?.name}
            last4="••••"
            exp="MM/YY"
            color={color}
          />
          <SummaryList
            label="Card summary"
            rows={[
              { label: "Spend limit", value: limit ? `${formatMoney(limit, { decimals: 0 })} ${periodLabel}` : "—" },
              { label: "Categories", value: categories.length ? categories.join(", ") : "None" },
              { label: "Card type", value: "Virtual Visa" },
              {
                label: "Goes live",
                value: goesLive
                  ? "Right away"
                  : `After ${forMe ? "you accept" : `${holder?.name ?? "the cardholder"} accepts`} the terms`,
              },
            ]}
          />
        </aside>
      </div>
    </Modal>
  );
}
