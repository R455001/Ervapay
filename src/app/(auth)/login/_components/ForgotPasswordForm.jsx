"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthCard } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import { IconSend } from "@/components/icons";
import { authClient } from "@/lib/auth/client";
import styles from "../../auth-forms.module.css";

const schema = z.object({ email: z.email("Enter your work email") });

export default function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  async function onSubmit({ email }) {
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    if (error?.status === 429) return setError("email", { message: "Too many requests. Wait a minute and try again." });
    // Same answer whether or not the account exists.
    setSentTo(email);
  }

  if (sentTo)
    return (
      <AuthCard
        icon={IconSend}
        title="Check your email"
        subtitle="If an account exists for this email, a reset link is on its way."
      >
        <p className={styles.emailLine}>
          <strong>{sentTo}</strong>
        </p>
        <Button href="/login" variant="secondary" size="lg" className={styles.submit}>
          Back to sign in
        </Button>
      </AuthCard>
    );

  return (
    <AuthCard title="Reset password" subtitle="Enter the email you sign in with.">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Work email" error={errors.email?.message}>
          {(a11y) => (
            <TextInput
              {...a11y}
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
            />
          )}
        </Field>
        <Button type="submit" size="lg" loading={isSubmitting} className={styles.submit}>
          Send reset link
        </Button>
      </form>
      <p className={styles.switch}>
        Remembered it?{" "}
        <Link href="/login" className={styles.link}>
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
