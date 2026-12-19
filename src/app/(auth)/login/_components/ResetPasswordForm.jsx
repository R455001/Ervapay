"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AuthCard } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import Field from "@/components/ui/Field/Field";
import PasswordInput, { PasswordMeter } from "@/components/ui/PasswordInput/PasswordInput";
import { IconLock } from "@/components/icons";
import { authClient } from "@/lib/auth/client";
import { isStrongPassword } from "@/lib/auth/password";
import styles from "../../auth-forms.module.css";

const schema = z
  .object({
    password: z.string().refine(isStrongPassword, "Meet every password rule below"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match" });

/** Step 2 of forgot password: the emailed link lands here with ?token= (or ?error=INVALID_TOKEN). */
export default function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });
  const password = useWatch({ control, name: "password" });

  if (!token || params.get("error")) return <LinkExpired />;

  async function onSubmit({ password: newPassword }) {
    const { error } = await authClient.resetPassword({ newPassword, token });
    if (error) {
      return setError("root", {
        message:
          error.code === "INVALID_TOKEN"
            ? "This reset link has expired or was already used. Ask for a new one."
            : "We couldn't save your new password. Please try again.",
      });
    }
    toast.success("Password changed", { description: "Sign in with your new password." });
    router.replace("/login");
  }

  return (
    <AuthCard title="Set a new password" subtitle="Use at least 10 characters you don't use anywhere else.">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="New password" error={errors.password?.message}>
          {(a11y) => (
            <>
              <PasswordInput
                placeholder="At least 10 characters"
                {...a11y}
                aria-describedby={[a11y["aria-describedby"], "reset-password-rules"].filter(Boolean).join(" ")}
                {...register("password")}
                autoComplete="new-password"
              />
              <PasswordMeter value={password} id="reset-password-rules" />
            </>
          )}
        </Field>
        <Field label="Confirm new password" error={errors.confirm?.message}>
          {(a11y) => (
            <PasswordInput
              placeholder="Type the new password again"
              {...a11y}
              {...register("confirm")}
              autoComplete="new-password"
            />
          )}
        </Field>
        {errors.root && (
          <p className={styles.error} role="alert">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" loading={isSubmitting} className={styles.submit}>
          Save new password
        </Button>
      </form>
      <p className={styles.switch}>
        <Link href="/login" className={styles.link}>
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}

function LinkExpired() {
  return (
    <AuthCard
      icon={IconLock}
      title="This reset link doesn't work"
      subtitle="It may have expired or already been used. Reset links work once, for 30 minutes."
    >
      <Button href="/forgot-password" size="lg" className={styles.submit}>
        Send a new link
      </Button>
    </AuthCard>
  );
}
