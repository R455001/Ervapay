"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Panel from "@/components/data/Panel/Panel";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Field from "@/components/ui/Field/Field";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import PasswordInput, { PASSWORD_RULES, PasswordMeter } from "@/components/ui/PasswordInput/PasswordInput";
import { IconCopy, IconDownload, IconLock, IconServer, IconShieldCheck } from "@/components/icons";
import { authClient, twoFactor } from "@/lib/auth/client";
import { signOutDeviceAction, signOutOtherDevicesAction } from "@/lib/demo/actions/security";
import styles from "./settings.module.css";

const schema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().refine((p) => PASSWORD_RULES.every((r) => r.test(p)), "Meet every password rule below"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Passwords don't match" })
  .refine((v) => v.next !== v.current, { path: ["next"], message: "Choose a password you haven't used here" });

function PasswordForm() {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { current: "", next: "", confirm: "" } });
  const next = useWatch({ control, name: "next" });

  async function save(values) {
    const { error } = await authClient.changePassword({
      currentPassword: values.current,
      newPassword: values.next,
      revokeOtherSessions: true,
    });
    if (error) {
      return error.code === "INVALID_PASSWORD"
        ? setError("current", { message: "That isn't your current password" })
        : toast.error("Couldn't change your password", { description: "Please try again." });
    }
    reset();
    toast.success("Password changed", { description: "Other devices were signed out." });
  }

  return (
    <Panel title="Password" description="Changing it signs you out everywhere else">
      <form className={styles.form} onSubmit={handleSubmit(save)} noValidate>
        <Field label="Current password" error={errors.current?.message}>
          {(a11y) => (
            <PasswordInput
              placeholder="Your current password"
              {...a11y}
              {...register("current")}
              autoComplete="current-password"
            />
          )}
        </Field>
        <Field label="New password" error={errors.next?.message}>
          {(a11y) => (
            <>
              <PasswordInput
                placeholder="At least 10 characters"
                {...a11y}
                aria-describedby={[a11y["aria-describedby"], "new-password-rules"].filter(Boolean).join(" ")}
                {...register("next")}
                autoComplete="new-password"
              />
              <PasswordMeter value={next} id="new-password-rules" />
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
        <div className={styles.formFoot}>
          <span />
          <Button type="submit" icon={<IconLock size={16} />} loading={isSubmitting}>
            Change password
          </Button>
        </div>
      </form>
    </Panel>
  );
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

const CONFIRM = {
  codes: {
    title: "Create new recovery codes?",
    description: "Your current codes stop working. Enter your password to continue.",
    action: "Create codes",
  },
  disable: {
    title: "Turn off two-factor?",
    description: "Signing in will only need your password. Enter it to confirm.",
    action: "Turn off",
  },
};

/** Password check, then new recovery codes or 2FA off. */
function TwoFactorDialog({ mode, onClose }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState(null);
  const copy = CONFIRM[mode];

  async function submit(e) {
    e.preventDefault();
    if (!password) return setError("Enter your password");
    setBusy(true);
    const { data, error: failed } =
      mode === "codes" ? await twoFactor.generateBackupCodes({ password }) : await twoFactor.disable({ password });
    setBusy(false);
    if (failed)
      return setError(failed.status === 429 ? "Too many attempts. Wait a minute." : "That password isn't right.");
    if (mode === "codes") return setCodes(data.backupCodes);
    toast.success("Two-factor authentication is off");
    onClose();
    router.refresh();
  }

  if (codes)
    return (
      <Modal
        open
        onOpenChange={onClose}
        title="Save your new recovery codes"
        description="Each code lets you sign in once if you lose your phone. The old codes no longer work."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              icon={<IconCopy size={16} />}
              onClick={async () => {
                await navigator.clipboard.writeText(codes.join("\n"));
                toast.success("Recovery codes copied");
              }}
            >
              Copy
            </Button>
            <Button variant="secondary" icon={<IconDownload size={16} />} onClick={() => downloadCodes(codes)}>
              Download
            </Button>
            <Button onClick={onClose}>Done</Button>
          </>
        }
      >
        <ul className={`bm_tabular ${styles.codes}`} aria-label="Recovery codes">
          {codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Modal>
    );

  return (
    <Modal
      open
      onOpenChange={onClose}
      title={copy.title}
      description={copy.description}
      size="sm"
      as="form"
      onSubmit={submit}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" variant={mode === "disable" ? "danger" : "primary"} loading={busy}>
            {copy.action}
          </Button>
        </>
      }
    >
      <Field label="Password" error={error}>
        {(a11y) => (
          <PasswordInput
            placeholder="Your current password"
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
    </Modal>
  );
}

function TwoFactor({ enabled }) {
  const [dialog, setDialog] = useState(null); // "codes" | "disable"
  return (
    <Panel title="Two-factor authentication" description="A code from your phone at every sign-in">
      <div className={styles.form}>
        <div className={styles.statusRow}>
          <span className={styles.statusText}>
            <span className={styles.statusIcon} aria-hidden>
              <IconShieldCheck size={22} />
            </span>
            <span>
              <strong>Authenticator app</strong>
              <span className={styles.muted}>{enabled ? "Turned on" : "Not set up yet"}</span>
            </span>
          </span>
          <Badge tone={enabled ? "success" : "warning"} dot>
            {enabled ? "On" : "Off"}
          </Badge>
        </div>
        <div className={styles.actionsRow}>
          {enabled ? (
            <>
              <Button variant="secondary" onClick={() => setDialog("codes")}>
                New recovery codes
              </Button>
              <Button variant="ghost" onClick={() => setDialog("disable")}>
                Turn off
              </Button>
            </>
          ) : (
            <Button href="/two-factor">Set up two-factor</Button>
          )}
        </div>
      </div>
      {dialog && <TwoFactorDialog mode={dialog} onClose={() => setDialog(null)} />}
    </Panel>
  );
}

function Sessions({ devices }) {
  const router = useRouter();
  const [sessions, setSessions] = useState(devices);
  const [pending, setPending] = useState(null);
  const others = sessions.filter((s) => !s.current);

  async function signOut(id, message) {
    setPending(id);
    const result = id === "all" ? await signOutOtherDevicesAction() : await signOutDeviceAction(id);
    setPending(null);
    if (result?.error) return toast.error(result.error);
    setSessions((list) => list.filter((s) => s.current || (id !== "all" && s.id !== id)));
    toast.success(message);
    router.refresh();
  }

  return (
    <Panel
      title="Signed-in devices"
      description="Sign out anything you don't recognize"
      actions={
        others.length > 1 && (
          <Button
            size="sm"
            variant="secondary"
            loading={pending === "all"}
            onClick={() => signOut("all", "Signed out of all other devices")}
          >
            Sign out all others
          </Button>
        )
      }
    >
      <ul className={styles.sessions}>
        {sessions.map((s) => (
          <li key={s.id} className={styles.session}>
            <span className={styles.sessionIcon} aria-hidden>
              <IconServer size={18} />
            </span>
            <span className={styles.sessionText}>
              <strong>{s.device}</strong>
              <span className="bm_text_muted">{[s.place, s.when].filter(Boolean).join(" · ")}</span>
            </span>
            {s.current ? (
              <Badge tone="brand">This device</Badge>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                loading={pending === s.id}
                onClick={() => signOut(s.id, `Signed out of ${s.device}`)}
              >
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default function SecuritySettings({ twoFactorEnabled = false, devices = [] }) {
  return (
    <div className={styles.grid}>
      <PasswordForm />
      <div className={styles.stack}>
        <TwoFactor enabled={twoFactorEnabled} />
        <Sessions devices={devices} />
      </div>
    </div>
  );
}
