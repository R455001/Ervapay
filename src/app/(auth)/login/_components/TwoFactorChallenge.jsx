"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard, DemoHint } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import Field from "@/components/ui/Field/Field";
import OtpInput from "@/components/ui/OtpInput/OtpInput";
import TextInput from "@/components/ui/TextInput/TextInput";
import { IconShieldCheck } from "@/components/icons";
import { safeNext, twoFactor } from "@/lib/auth/client";
import styles from "../../auth-forms.module.css";
import { currentHome } from "@/lib/demo/session";

const ERRORS = {
  ACCOUNT_TEMPORARILY_LOCKED: "Too many wrong codes. Your account is locked for 15 minutes.",
  INVALID_TWO_FACTOR_COOKIE: "This sign-in took too long. Go back and sign in again.",
};

/** Second step of sign-in: authenticator code, or a recovery code if the phone is gone. */
export default function TwoFactorChallenge() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [mode, setMode] = useState("totp");
  const [code, setCode] = useState("");
  const [trust, setTrust] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const totp = mode === "totp";

  async function verify(e) {
    e.preventDefault();
    if (totp && code.length < 6) return setError("Enter all 6 digits from the app");
    if (!totp && !code.trim()) return setError("Enter one of your recovery codes");
    setBusy(true);
    const { error: failed } = totp
      ? await twoFactor.verifyTotp({ code, trustDevice: trust })
      : await twoFactor.verifyBackupCode({ code: code.trim(), trustDevice: trust });
    if (failed) {
      setBusy(false);
      return setError(
        ERRORS[failed.code] ??
          (totp
            ? "That code didn't match. Codes change every 30 seconds — try the current one."
            : "That recovery code isn't valid or was already used."),
      );
    }
    router.push(next ?? currentHome());
  }

  function switchMode() {
    setMode(totp ? "backup" : "totp");
    setCode("");
    setError("");
  }

  return (
    <AuthCard
      icon={IconShieldCheck}
      title="Two-factor check"
      subtitle={
        totp ? "Enter the 6-digit code from your authenticator app." : "Enter one of the recovery codes you saved."
      }
    >
      <form className={styles.form} onSubmit={verify} noValidate>
        {totp ? (
          <div className={styles.otpField}>
            <OtpInput
              value={code}
              onChange={(v) => {
                setCode(v);
                setError("");
              }}
              label="Authenticator code"
              invalid={Boolean(error)}
              autoFocus
            />
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
        ) : (
          <Field label="Recovery code" error={error}>
            {(a11y) => (
              <TextInput
                placeholder="ABCDE-12345"
                {...a11y}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError("");
                }}
                autoComplete="one-time-code"
                spellCheck={false}
                autoFocus
              />
            )}
          </Field>
        )}
        <Checkbox checked={trust} onChange={setTrust}>
          Trust this device for 30 days
        </Checkbox>
        <Button type="submit" size="lg" loading={busy} className={styles.submit} disabled={totp && code.length < 6}>
          Verify
        </Button>
      </form>
      <p className={styles.switch}>
        <button type="button" className={styles.link} onClick={switchMode}>
          {totp ? "Use a recovery code instead" : "Use the authenticator app instead"}
        </button>
      </p>
      <p className={styles.legal}>
        <Link href="/login">Back to sign in</Link>
      </p>
      <DemoHint label="Demo">Any 6 digits work, or one of the recovery codes shown during setup.</DemoHint>
    </AuthCard>
  );
}
