"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Switch from "@/components/ui/Switch/Switch";
import { IconSend } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./clients.module.css";

/**
 * E2 — invite a client (brand). They join by this invite only, no KYB
 * (REBUILD_PLAN §0.7). Optional opening allocation and first card.
 */
export default function InviteClientDialog({ open, onOpenChange, clients, agency, onInvite }) {
  const taken = new Set(clients.map((c) => c.contact.email.toLowerCase()));
  const names = new Set(clients.map((c) => c.name.toLowerCase()));
  const schema = z
    .object({
      company: z.string().trim().min(2, "Enter the client's company name"),
      contactName: z.string().trim().min(2, "Enter a contact name"),
      email: z.email("Enter a valid email"),
      opening: z.number().nullable(),
      cardOn: z.boolean(),
      cardLimit: z.number().nullable(),
      teamInvites: z.boolean(),
    })
    .superRefine((v, ctx) => {
      if (names.has(v.company.trim().toLowerCase()))
        ctx.addIssue({ code: "custom", path: ["company"], message: "You already have a client with this name" });
      if (taken.has(v.email.toLowerCase()))
        ctx.addIssue({ code: "custom", path: ["email"], message: "This email is already used by a client" });
      if (v.opening && v.opening > agency.walletAvailable)
        ctx.addIssue({
          code: "custom",
          path: ["opening"],
          message: `Your agency wallet has ${formatMoney(agency.walletAvailable)} available`,
        });
      if (v.cardOn && !(v.cardLimit > 0))
        ctx.addIssue({ code: "custom", path: ["cardLimit"], message: "Enter a monthly limit for the card" });
    });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      company: "",
      contactName: "",
      email: "",
      opening: null,
      cardOn: true,
      cardLimit: 5000,
      teamInvites: true,
    },
  });
  const cardOn = useWatch({ control, name: "cardOn" });

  async function submit(values) {
    await new Promise((r) => setTimeout(r, 500)); // BE-4: create client + invitation, allocate, issue card
    onInvite(values);
    reset();
  }

  return (
    <Modal
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
      title="Invite a client"
      description="They get an email to set up their account. Nothing is charged until they spend."
      size="lg"
      as="form"
      onSubmit={handleSubmit(submit)}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" icon={<IconSend size={16} />} loading={isSubmitting}>
            Send invite
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <Field label="Client company" error={errors.company?.message}>
          {(a11y) => (
            <TextInput
              {...a11y}
              {...register("company")}
              autoComplete="off"
              placeholder="e.g. Lumen Coffee Co."
              autoFocus
            />
          )}
        </Field>
        <div className={styles.row2}>
          <Field label="Contact name" error={errors.contactName?.message}>
            {(a11y) => <TextInput placeholder="Jordan Lee" {...a11y} {...register("contactName")} autoComplete="off" />}
          </Field>
          <Field label="Contact email" error={errors.email?.message}>
            {(a11y) => (
              <TextInput
                placeholder="jordan@client.com"
                {...a11y}
                {...register("email")}
                type="email"
                autoComplete="off"
              />
            )}
          </Field>
        </div>

        <div className={styles.box}>
          <p className={styles.boxTitle}>Starting setup</p>
          <Field
            label="Opening allocation (optional)"
            aside={`Agency wallet: ${formatMoney(agency.walletAvailable)}`}
            hint="Moved from your agency wallet to theirs when they accept."
            error={errors.opening?.message}
          >
            {(a11y) => (
              <Controller
                control={control}
                name="opening"
                render={({ field }) => (
                  <AmountInput {...a11y} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                )}
              />
            )}
          </Field>
          <div className={styles.toggleRow}>
            <span className={styles.toggleText}>
              <label htmlFor="invite-card">Issue a first virtual card</label>
              For their main ad account. You can change the limit later.
            </span>
            <Controller
              control={control}
              name="cardOn"
              render={({ field }) => <Switch id="invite-card" checked={field.value} onChange={field.onChange} />}
            />
          </div>
          {cardOn && (
            <Field label="Card monthly limit" error={errors.cardLimit?.message}>
              {(a11y) => (
                <Controller
                  control={control}
                  name="cardLimit"
                  render={({ field }) => (
                    <AmountInput {...a11y} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                  )}
                />
              )}
            </Field>
          )}
          <div className={styles.toggleRow}>
            <span className={styles.toggleText}>
              <label htmlFor="invite-team">Client can invite their own team</label>
              Their people build campaigns; you still control money and cards.
            </span>
            <Controller
              control={control}
              name="teamInvites"
              render={({ field }) => <Switch id="invite-team" checked={field.value} onChange={field.onChange} />}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
