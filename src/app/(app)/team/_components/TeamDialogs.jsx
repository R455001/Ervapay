"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import Switch from "@/components/ui/Switch/Switch";
import Callout from "@/components/ui/Callout/Callout";
import { IconCard, IconSend } from "@/components/icons";
import { ROLES } from "@/lib/auth/roles";
import { formatMoney } from "@/lib/utils/format";
import styles from "./team.module.css";

const ROLE_OPTIONS = ROLES.map((r) => ({ value: r.id, label: r.label, detail: r.description }));
const MAX_DEFAULT_LIMIT = 50_000;

/** D1 modal: email, role, optional default monthly card limit. */
export function InviteMemberDialog({ open, onOpenChange, members, onInvite }) {
  const taken = new Set(members.map((m) => m.email.toLowerCase()));
  const schema = z
    .object({
      email: z.email("Enter a valid work email"),
      role: z.enum(ROLES.map((r) => r.id)),
      limitOn: z.boolean(),
      limit: z.number().nullable(),
    })
    .superRefine((v, ctx) => {
      if (taken.has(v.email.toLowerCase()))
        ctx.addIssue({ code: "custom", path: ["email"], message: "This person is already in your workspace" });
      if (v.limitOn && !(v.limit > 0))
        ctx.addIssue({ code: "custom", path: ["limit"], message: "Enter a monthly limit" });
      if (v.limitOn && v.limit > MAX_DEFAULT_LIMIT)
        ctx.addIssue({
          code: "custom",
          path: ["limit"],
          message: `Default limit can be up to ${formatMoney(MAX_DEFAULT_LIMIT, { decimals: 0 })}`,
        });
    });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: "ad_manager", limitOn: true, limit: 5000 },
  });
  const limitOn = useWatch({ control, name: "limitOn" });

  async function submit(values) {
    await new Promise((r) => setTimeout(r, 500)); // BE-1: create invitation + send email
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
      title="Invite team member"
      description="They get an email to join your workspace. Invites expire after 7 days."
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
        <Field label="Work email" error={errors.email?.message}>
          {(a11y) => (
            <TextInput
              {...a11y}
              {...register("email")}
              type="email"
              autoComplete="off"
              placeholder="colleague@company.com"
              autoFocus
            />
          )}
        </Field>
        <div className={styles.fieldGroup}>
          <span className={styles.groupLabel} aria-hidden>
            Role
          </span>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <ChoiceCards
                label="Role"
                layout="grid"
                value={field.value}
                onChange={field.onChange}
                options={ROLE_OPTIONS}
              />
            )}
          />
        </div>
        <div className={styles.limitBox}>
          <div className={styles.limitHead}>
            <span className={styles.limitIcon} aria-hidden>
              <IconCard size={16} />
            </span>
            <span className={styles.limitText}>
              <label htmlFor="invite-limit-on" className={styles.limitTitle}>
                Default monthly card limit
              </label>
              <span className="bm_text_muted">Used for cards issued to them. You can change it per card.</span>
            </span>
            <Controller
              control={control}
              name="limitOn"
              render={({ field }) => <Switch id="invite-limit-on" checked={field.value} onChange={field.onChange} />}
            />
          </div>
          {limitOn && (
            <Field label="Monthly limit" error={errors.limit?.message}>
              {(a11y) => (
                <Controller
                  control={control}
                  name="limit"
                  render={({ field }) => (
                    <AmountInput {...a11y} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                  )}
                />
              )}
            </Field>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** Change a member's role. The owner always stays Admin. */
export function ChangeRoleDialog({ member, onOpenChange, onSave }) {
  const [role, setRole] = useState(member?.role);
  if (!member) return null;
  const name = member.name || member.email;

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={`Change role for ${name}`}
      description="The new role applies the next time they load a page."
      size="lg"
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button disabled={role === member.role} onClick={() => onSave(member, role)}>
            Save role
          </Button>
        </>
      }
    >
      <ChoiceCards label="Role" layout="grid" value={role} onChange={setRole} options={ROLE_OPTIONS} />
    </Modal>
  );
}

/** Confirm removing a member or revoking an invite. */
export function RemoveMemberDialog({ member, cardCount, onOpenChange, onConfirm }) {
  if (!member) return null;
  const invited = member.status === "invited";
  const name = member.name || member.email;

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={invited ? `Revoke invite for ${name}?` : `Remove ${name}?`}
      size="sm"
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button variant="danger" onClick={() => onConfirm(member)}>
            {invited ? "Revoke invite" : "Remove member"}
          </Button>
        </>
      }
    >
      {invited ? (
        <p className="bm_text_muted">The invite link stops working. You can invite them again later.</p>
      ) : (
        <div className={styles.dialogBody}>
          <p className="bm_text_muted">They lose access to this workspace right away.</p>
          {cardCount > 0 && (
            <Callout tone="warning">
              Their {cardCount === 1 ? "card is" : `${cardCount} cards are`} frozen so no new payments go through.
              Cancel or reassign {cardCount === 1 ? "it" : "them"} from Cards.
            </Callout>
          )}
        </div>
      )}
    </Modal>
  );
}
