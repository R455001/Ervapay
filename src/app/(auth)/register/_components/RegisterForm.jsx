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
import PasswordInput, { PASSWORD_RULES, PasswordMeter } from "@/components/ui/PasswordInput/PasswordInput";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import { demoRegister } from "@/lib/demo/auth-actions";
import styles from "../../auth-forms.module.css";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter a valid work email"),
  business: z.string().trim().min(2, "Enter your agency name"),
  password: z.string().refine((p) => PASSWORD_RULES.every((r) => r.test(p)), "Meet every password rule below"),
  terms: z.literal(true, { error: "Accept the terms to continue" }),
});

export default function RegisterForm() {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", business: "", password: "", terms: false },
  });
  const password = useWatch({ control, name: "password" });

  async function onSubmit({ terms: _terms, ...values }) {
    const result = await demoRegister(values);
    if (result?.error) return setError("root", { message: result.error });
    // Same next step whether or not the email was new — the page never says which.
    router.push(`/register/verify?email=${encodeURIComponent(values.email.trim().toLowerCase())}`);
  }

  return (
    <AuthCard title="Create account" subtitle="Start with your business details" aside="Step 1 of 2" width="lg">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Full name" error={errors.name?.message}>
          {(a11y) => <TextInput placeholder="Jordan Lee" {...a11y} {...register("name")} autoComplete="name" />}
        </Field>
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
        <Field label="Agency name" hint="Your clients see this name" error={errors.business?.message}>
          {(a11y) => (
            <TextInput
              placeholder="e.g. Summit Media"
              {...a11y}
              {...register("business")}
              autoComplete="organization"
            />
          )}
        </Field>
        <Field label="Create password" error={errors.password?.message}>
          {(a11y) => (
            <>
              <PasswordInput
                placeholder="At least 10 characters"
                {...a11y}
                aria-describedby={[a11y["aria-describedby"], "password-rules"].filter(Boolean).join(" ")}
                {...register("password")}
                autoComplete="new-password"
              />
              <PasswordMeter value={password} id="password-rules" />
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
                describedBy="terms-error"
              >
                I agree to the <Link href="/terms">Account agreement</Link>, <Link href="/privacy">Privacy policy</Link>{" "}
                and to get documents electronically.
              </Checkbox>
            )}
          />
          {errors.terms && (
            <p id="terms-error" className={styles.error} role="alert">
              {errors.terms.message}
            </p>
          )}
        </div>
        {errors.root && (
          <p className={styles.error} role="alert">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" loading={isSubmitting} className={styles.submit}>
          Continue
        </Button>
      </form>
      <p className={styles.switch}>
        Already have an account?{" "}
        <Link href="/login" className={styles.link}>
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
