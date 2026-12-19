"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AuthCard, DemoHint } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import OtpInput from "@/components/ui/OtpInput/OtpInput";
import { IconClock, IconSend } from "@/components/icons";
import { emailOtp } from "@/lib/auth/client";
import styles from "../../auth-forms.module.css";

const RESEND_AFTER = 42;

const OTP_ERRORS = {
  OTP_EXPIRED: "That code has expired. Send a new code.",
  TOO_MANY_ATTEMPTS: "Too many tries with this code. Send a new code.",
};

export default function VerifyEmailForm() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_AFTER);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(e) {
    e.preventDefault();
    if (code.length < 6) return setError("Enter all 6 digits");
    setBusy(true);
    const { error: failed } = await emailOtp.verifyEmail({ email, otp: code });
    if (failed) {
      setBusy(false);
      return setError(OTP_ERRORS[failed.code] ?? "That code isn't right. Check the email or send a new code.");
    }
    // Verifying signs the new user in; KYB is next.
    toast.success("Email verified");
    router.push("/onboarding");
  }

  async function resend() {
    setWait(RESEND_AFTER);
    const { error: failed } = await emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    if (failed) return toast.error("Couldn't send a new code", { description: "Wait a minute and try again." });
    toast.success("New code sent", { description: email });
  }

  return (
    <AuthCard icon={IconSend} title="Check your inbox" subtitle="We sent a 6-digit code to">
      <p className={styles.emailLine}>
        <strong>{email || "your work email"}</strong>{" "}
        <Link href="/register" className={styles.link}>
          Change
        </Link>
      </p>
      <form className={styles.form} onSubmit={verify} noValidate>
        <div className={styles.otpField}>
          <span className={styles.label} id="otp-label">
            Verification code
          </span>
          <OtpInput
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            invalid={Boolean(error)}
            autoFocus
          />
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </div>
        <div className={styles.resendRow}>
          {wait > 0 ? (
            <span className="bm_tabular" aria-live="off">
              <IconClock size={14} /> Send a new code in 0:{String(wait).padStart(2, "0")}
            </span>
          ) : (
            <button type="button" className={styles.link} onClick={resend}>
              Send a new code
            </button>
          )}
        </div>
        <Button type="submit" size="lg" loading={busy} className={styles.submit} disabled={code.length < 6}>
          Verify
        </Button>
      </form>
      <p className={styles.legal}>Can&rsquo;t find it? Check your spam folder or contact support.</p>
      <DemoHint label="Demo">No email is sent — any 6 digits work.</DemoHint>
    </AuthCard>
  );
}
