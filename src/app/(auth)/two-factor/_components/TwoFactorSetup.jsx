"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { encode } from "uqr";
import { AuthCard, DemoHint } from "@/components/auth/AuthSplit";
import Button from "@/components/ui/Button/Button";
import OtpInput from "@/components/ui/OtpInput/OtpInput";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import Field from "@/components/ui/Field/Field";
import PasswordInput from "@/components/ui/PasswordInput/PasswordInput";
import { IconCheck, IconCopy, IconDownload, IconShieldCheck } from "@/components/icons";
import { twoFactor } from "@/lib/auth/client";
import styles from "../../auth-forms.module.css";

const STEPS = ["Scan QR code", "Verify code", "Recovery codes"];

/** The otpauth:// link as a scannable QR code (dark modules on white, one SVG path). */
function QrCode({ value, size = 148 }) {
  const { size: n, data } = encode(value, { ecc: "M", border: 0 });
  let d = "";
  data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)));
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${n} ${n}`}
      role="img"
      aria-label="QR code for your authenticator app"
      shapeRendering="crispEdges"
    >
      <path d={d} fill="#0b1437" />
    </svg>
  );
}

/** "otpauth://totp/…?secret=ABCD…" → "ABCD EFGH …" (easier to type). */
function setupKey(totpURI) {
  const secret = new URL(totpURI).searchParams.get("secret") ?? "";
  return secret.match(/.{1,4}/g)?.join(" ") ?? "";
}

function downloadCodes(codes) {
  const text = `BizzMoney recovery codes\nEach code works once. Keep them somewhere safe.\n\n${codes.join("\n")}\n`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "bizzmoney-recovery-codes.txt" });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Two-factor setup (B3) — one step at a time; recovery codes only after the
 * code is verified. Better Auth turns 2FA on when the first code checks out.
 */
export default function TwoFactorSetup({ enabled = false, backHref = "/settings", homeHref = "/" }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [password, setPassword] = useState("");
  const [setup, setSetup] = useState(null); // { totpURI, backupCodes }
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  if (enabled && step === 0 && !setup) return <AlreadyOn backHref={backHref} />;

  async function start(e) {
    e.preventDefault();
    if (!password) return setError("Enter your password");
    setBusy(true);
    const { data, error: failed } = await twoFactor.enable({ password, issuer: "BizzMoney" });
    setBusy(false);
    if (failed)
      return setError(failed.status === 429 ? "Too many attempts. Wait a minute." : "That password isn't right.");
    setPassword("");
    setError("");
    setSetup(data);
  }

  async function verify(e) {
    e.preventDefault();
    if (code.length < 6) return setError("Enter all 6 digits from the app");
    setBusy(true);
    const { error: failed } = await twoFactor.verifyTotp({ code });
    setBusy(false);
    if (failed) return setError("That code didn't match. Codes change every 30 seconds — try the current one.");
    setStep(2);
  }

  async function copyAll() {
    await navigator.clipboard.writeText(setup.backupCodes.join("\n"));
    toast.success("Recovery codes copied");
  }

  const key = setup ? setupKey(setup.totpURI) : "";

  return (
    <AuthCard
      title="Set up two-factor authentication"
      subtitle="Protect payouts and card details with a code from an authenticator app."
      width="xl"
    >
      <ol className={styles.steps} aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={styles.step}
            data-state={i < step ? "done" : i === step ? "current" : "upcoming"}
            aria-current={i === step ? "step" : undefined}
          >
            <span className={styles.stepNum}>{i < step ? <IconCheck size={13} strokeWidth={3} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      {step === 0 && !setup && (
        <form className={styles.panel} onSubmit={start} noValidate aria-labelledby="step-password">
          <h3 id="step-password" className={styles.panelTitle}>
            Confirm it&rsquo;s you
          </h3>
          <Field label="Password" error={error}>
            {(a11y) => (
              <PasswordInput
                placeholder="Your password"
                {...a11y}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                autoComplete="current-password"
                autoFocus
              />
            )}
          </Field>
          <div className={styles.row}>
            <span />
            <Button type="submit" loading={busy}>
              Continue
            </Button>
          </div>
        </form>
      )}

      {step === 0 && setup && (
        <section className={styles.panel} aria-labelledby="step-scan">
          <h3 id="step-scan" className={styles.panelTitle}>
            Scan this QR code with your authenticator app
          </h3>
          <div className={styles.qrRow}>
            <div className={styles.qr}>
              <QrCode value={setup.totpURI} />
            </div>
            <div className={styles.qrSide}>
              <p className={styles.muted}>
                Use Google Authenticator, 1Password, Authy or any TOTP app. Can&rsquo;t scan? Enter this key, or open
                the link on the phone that has the app.
              </p>
              <span className={styles.label}>Setup key</span>
              <div className={styles.secret}>
                <span className="bm_tabular">{key}</span>
                <CopyButton value={key.replace(/\s/g, "")} label="Setup key" />
              </div>
            </div>
          </div>
          <div className={styles.row}>
            <Button href={setup.totpURI} variant="secondary">
              Open in authenticator app
            </Button>
            <Button onClick={() => setStep(1)}>I&rsquo;ve added it</Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <form className={styles.panel} onSubmit={verify} noValidate aria-labelledby="step-verify">
          <h3 id="step-verify" className={styles.panelTitle}>
            Enter the 6-digit code from the app
          </h3>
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
          <div className={styles.row}>
            <Button variant="ghost" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button type="submit" loading={busy} disabled={code.length < 6}>
              Verify code
            </Button>
          </div>
          <DemoHint label="Demo">Any 6 digits work.</DemoHint>
        </form>
      )}

      {step === 2 && (
        <section className={styles.panel} aria-labelledby="step-codes">
          <div className={styles.row}>
            <h3 id="step-codes" className={styles.panelTitle}>
              Save your recovery codes
            </h3>
            <div className={styles.rowEnd}>
              <Button size="sm" variant="secondary" icon={<IconCopy size={14} />} onClick={copyAll}>
                Copy
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={<IconDownload size={14} />}
                onClick={() => downloadCodes(setup.backupCodes)}
              >
                Download
              </Button>
            </div>
          </div>
          <p className={styles.muted}>
            If you lose your phone, each code lets you sign in once. Store them in your password manager.
          </p>
          <ul className={`bm_tabular ${styles.codes}`} aria-label="Recovery codes">
            {setup.backupCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <Checkbox checked={saved} onChange={setSaved}>
            I saved my recovery codes somewhere safe
          </Checkbox>
        </section>
      )}

      <div className={styles.foot}>
        {step < 2 ? (
          <Link href={backHref} className={styles.muted}>
            Cancel setup
          </Link>
        ) : (
          <span />
        )}
        {step === 2 && (
          <Button
            icon={<IconCheck size={16} />}
            disabled={!saved}
            onClick={() => {
              toast.success("Two-factor authentication is on");
              router.push(homeHref);
              router.refresh();
            }}
          >
            Finish
          </Button>
        )}
      </div>
    </AuthCard>
  );
}

function AlreadyOn({ backHref }) {
  return (
    <AuthCard
      icon={IconShieldCheck}
      title="Two-factor authentication is on"
      subtitle="You'll enter a code from your authenticator app when you sign in on a new device."
    >
      <Button href={backHref} size="lg" variant="secondary" className={styles.submit}>
        Back to settings
      </Button>
    </AuthCard>
  );
}
