"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthCard, DemoHint } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import PasswordInput from "@/components/ui/PasswordInput/PasswordInput";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import { safeNext, signIn } from "@/lib/auth/client";
import { DEMO_ADMIN_EMAIL, DEMO_AGENCY_EMAIL, DEMO_CLIENT_EMAIL, DEMO_PASSWORD } from "@/lib/dev/demo-auth";
import styles from "../../auth-forms.module.css";
import { currentHome } from "@/lib/demo/session";

const schema = z.object({
  email: z.email("Enter your work email"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export default function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", password: "", remember: true } });

  async function onSubmit(values) {
    const email = values.email.trim().toLowerCase();
    const { data, error } = await signIn.email({ email, password: values.password, rememberMe: values.remember });
    if (error) {
      // Not verified yet: Better Auth just sent a fresh code.
      if (error.code === "EMAIL_NOT_VERIFIED")
        return router.push(`/register/verify?email=${encodeURIComponent(email)}`);
      if (error.status === 429)
        return setError("password", { message: "Too many attempts. Wait a few seconds and try again." });
      // Never say which one is wrong — that tells attackers which emails exist.
      return setError("password", { message: "Email or password is incorrect. Try again or reset your password." });
    }
    if (data?.twoFactorRedirect) {
      return router.push(next ? `/login/two-factor?next=${encodeURIComponent(next)}` : "/login/two-factor");
    }
    router.push(next ?? currentHome());
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your BizzMoney account">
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
        <Field
          label="Password"
          aside={
            <Link href="/forgot-password" className={styles.link}>
              Forgot password?
            </Link>
          }
          error={errors.password?.message}
        >
          {(a11y) => (
            <PasswordInput
              placeholder="Your password"
              {...a11y}
              {...register("password")}
              autoComplete="current-password"
            />
          )}
        </Field>
        <Controller
          control={control}
          name="remember"
          render={({ field }) => (
            <Checkbox checked={field.value} onChange={field.onChange}>
              Keep me signed in for 30 days
            </Checkbox>
          )}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className={styles.submit}>
          Sign in
        </Button>
      </form>
      <p className={styles.switch}>
        New to BizzMoney?{" "}
        <Link href="/register" className={styles.link}>
          Create an account
        </Link>
      </p>
      <p className={styles.legal}>
        <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link>
      </p>
      <DemoHint label="Demo">
        Password {DEMO_PASSWORD} · agency: {DEMO_AGENCY_EMAIL} · client: {DEMO_CLIENT_EMAIL} · admin: {DEMO_ADMIN_EMAIL}
      </DemoHint>
    </AuthCard>
  );
}
