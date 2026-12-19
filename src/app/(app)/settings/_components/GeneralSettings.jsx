"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Panel from "@/components/data/Panel/Panel";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import Switch from "@/components/ui/Switch/Switch";
import Badge from "@/components/ui/Badge/Badge";
import { roleLabel } from "@/lib/auth/roles";
import { maskPhone, phoneError } from "@/lib/utils/masks";
import { updateProfileAction } from "@/lib/demo/actions/profile";
import styles from "./settings.module.css";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  title: z.string().trim().optional(),
  phone: z.string().refine((v) => v === "" || !phoneError(v), "Enter a 10-digit US phone number"),
});

// Demo business record (what KYB verified). BE-2: from the business + Stripe account.
const BUSINESS = [
  ["Legal name", "Apex Growth Media LLC"],
  ["EIN", "••-•••6789"],
  ["Business type", "Limited liability company"],
  ["Registered address", "1200 Harbor Way, Oakland, CA 94607"],
  [
    "Verification",
    <Badge key="v" tone="success" dot>
      Verified
    </Badge>,
  ],
];

const NOTIFICATIONS = [
  { id: "declines", title: "Card declines", text: "Right away, by email and in the app.", on: true },
  { id: "large", title: "Payments over $5,000", text: "Any card in the workspace.", on: true },
  { id: "funds", title: "Deposits and withdrawals", text: "When money arrives or leaves the wallet.", on: true },
  { id: "weekly", title: "Weekly spend summary", text: "Mondays, by email.", on: false },
];

export function ProfileForm({ user }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user.name, title: user.title ?? "", phone: "" },
  });

  async function save(values) {
    // Phone is kept in the form only for now — card alerts (and storing it) come with BE-3.
    const result = await updateProfileAction({ name: values.name, title: values.title });
    if (result?.error) return toast.error(result.error);
    reset(values);
    toast.success("Profile saved");
    router.refresh();
  }

  const phone = register("phone");

  return (
    <Panel title="Profile" description="How you appear to your team">
      <form className={styles.form} onSubmit={handleSubmit(save)} noValidate>
        <div className={styles.row2}>
          <Field label="Full name" error={errors.name?.message}>
            {(a11y) => <TextInput placeholder="Your full name" {...a11y} {...register("name")} autoComplete="name" />}
          </Field>
          <Field label="Job title" error={errors.title?.message}>
            {(a11y) => (
              <TextInput
                placeholder="e.g. Marketing Director"
                {...a11y}
                {...register("title")}
                autoComplete="organization-title"
              />
            )}
          </Field>
        </div>
        <div className={styles.row2}>
          <Field label="Email" hint="Used to sign in. Contact support to change it.">
            {(a11y) => <TextInput {...a11y} value={user.email} readOnly />}
          </Field>
          <Field label="Mobile phone" hint="Optional. For urgent card alerts." error={errors.phone?.message}>
            {(a11y) => (
              <TextInput
                {...a11y}
                {...phone}
                onChange={(e) => {
                  e.target.value = maskPhone(e.target.value);
                  phone.onChange(e);
                }}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="(415) 555-0100"
              />
            )}
          </Field>
        </div>
        <div className={styles.formFoot}>
          <span className={styles.muted}>
            Role: <strong>{roleLabel(user.role)}</strong>
          </span>
          <div className={styles.formFootEnd}>
            {isDirty && (
              <Button variant="ghost" onClick={() => reset()}>
                Discard
              </Button>
            )}
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </div>
      </form>
    </Panel>
  );
}

export function Notifications() {
  const [state, setState] = useState(() => Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, n.on])));
  return (
    <Panel title="Notifications" description="Email and in-app alerts for you">
      <div className={styles.toggles}>
        {NOTIFICATIONS.map((n) => (
          <div key={n.id} className={styles.toggle}>
            <span className={styles.toggleText}>
              <label htmlFor={`notify-${n.id}`} className={styles.toggleTitle}>
                {n.title}
              </label>
              <span className={styles.muted}>{n.text}</span>
            </span>
            <Switch
              id={`notify-${n.id}`}
              checked={state[n.id]}
              onChange={(v) => {
                setState((s) => ({ ...s, [n.id]: v }));
                toast.success(v ? `${n.title}: on` : `${n.title}: off`); // BE-1: save preference
              }}
            />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function GeneralSettings({ user }) {
  return (
    <div className={styles.grid}>
      <div className={styles.stack}>
        <ProfileForm user={user} />
        <Notifications />
      </div>
      <Panel title="Business" description="From your verification">
        <dl className={styles.facts}>
          {BUSINESS.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.muted}>
          These details were verified with our banking partner. To change them, contact support.
        </p>
      </Panel>
    </div>
  );
}
