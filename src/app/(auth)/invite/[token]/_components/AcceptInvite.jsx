"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthCard } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import PasswordInput, { PASSWORD_RULES, PasswordMeter } from "@/components/ui/PasswordInput/PasswordInput";
import forms from "../../../auth-forms.module.css";
import styles from "./invite.module.css";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  password: z.string().refine((p) => PASSWORD_RULES.every((r) => r.test(p)), "Meet every password rule below"),
  terms: z.literal(true, { error: "Accept the terms to continue" }),
});

/**
 * A client contact accepts the agency's invite: sets a name and password,
 * then lands in the client app. No KYB for clients (REBUILD_PLAN §0.7).
 */
export default function AcceptInvite({ agency, clientName, name, email }) {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name, password: "", terms: false } });
  const password = useWatch({ control, name: "password" });

  async function submit() {
    await new Promise((r) => setTimeout(r, 600)); // BE-4: accept invitation + create the client user
    router.push("/client");
  }

  return (
    <AuthCard title="Set up your account" subtitle={`${agency.name} invited you to ${clientName}.`} width="lg">
      <div className={styles.inviter}>
        <span className={styles.mark} aria-hidden>
          {agency.monogram}
        </span>
        <p>
          <strong>{agency.name}</strong> manages your ad budget and cards. You&apos;ll connect your ad accounts and run
          campaigns from here.
        </p>
      </div>
      <form className={forms.form} onSubmit={handleSubmit(submit)} noValidate>
        <Field label="Full name" error={errors.name?.message}>
          {(a11y) => <TextInput placeholder="Your full name" {...a11y} {...register("name")} autoComplete="name" />}
        </Field>
        <Field label="Email" hint="The invite was sent here.">
          {(a11y) => <TextInput {...a11y} value={email} readOnly />}
        </Field>
        <Field label="Create password" error={errors.password?.message}>
          {(a11y) => (
            <>
              <PasswordInput
                placeholder="At least 10 characters"
                {...a11y}
                aria-describedby={[a11y["aria-describedby"], "invite-password-rules"].filter(Boolean).join(" ")}
                {...register("password")}
                autoComplete="new-password"
              />
              <PasswordMeter value={password} id="invite-password-rules" />
            </>
          )}
        </Field>
        <div>
          <Controller
            control={control}
            name="terms"
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onChange={field.onChange}
                invalid={Boolean(errors.terms)}
                describedBy="invite-terms-error"
              >
                I agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy policy</Link>
              </Checkbox>
            )}
          />
          {errors.terms && (
            <p id="invite-terms-error" className={forms.error} role="alert">
              {errors.terms.message}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" loading={isSubmitting} className={forms.submit}>
          Accept invite
        </Button>
      </form>
      <p className={forms.switch}>
        Already set up?{" "}
        <Link href="/login" className={forms.link}>
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}

/** Unknown, used or old link. Never says which, so links can't be probed. */
export function InviteExpired() {
  return (
    <AuthCard title="This invite link doesn't work" subtitle="It may have expired or already been used.">
      <p className={styles.text}>
        Ask the agency that manages your account to send a new invite. If you already set up your account, sign in.
      </p>
      <Button href="/login" size="lg" className={forms.submit}>
        Go to sign in
      </Button>
    </AuthCard>
  );
}
