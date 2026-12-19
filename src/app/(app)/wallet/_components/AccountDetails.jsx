"use client";

import { useState } from "react";
import { toast } from "sonner";
import Panel from "@/components/data/Panel/Panel";
import Badge from "@/components/ui/Badge/Badge";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import { IconBank, IconEye, IconEyeOff, IconInfo, IconShieldCheck } from "@/components/icons";
import { revealAccountNumberAction } from "@/lib/demo/actions/wallet";
import styles from "./wallet.module.css";

const SETTLEMENT =
  "ACH deposits started before 2:00 PM ET settle the next business day. Wire deposits are usually credited within 15 minutes during Federal Reserve hours.";

function Field({ label, children, action }) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldText}>
        <p className={styles.fieldLabel}>{label}</p>
        <div className={styles.fieldValue}>{children}</div>
      </div>
      {action && <div className={styles.fieldActions}>{action}</div>}
    </div>
  );
}

/** Wallet ABA details. The full account number is fetched from Stripe only when revealed or copied. */
export default function AccountDetails({ account, ready }) {
  const [number, setNumber] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  async function fullNumber() {
    if (number) return number;
    setLoading(true);
    const res = await revealAccountNumberAction();
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return null;
    }
    setNumber(res.number);
    return res.number;
  }

  async function toggle() {
    if (revealed) return setRevealed(false);
    if (await fullNumber()) setRevealed(true);
  }

  return (
    <Panel
      id="account-details"
      title="Account details"
      eyebrow="For ACH and wire deposits"
      actions={
        ready ? (
          <span className={styles.verified}>
            <IconShieldCheck size={16} />
            Account open
          </span>
        ) : (
          <Badge tone="info" dot>
            Opening
          </Badge>
        )
      }
    >
      <p className={styles.panelIntro}>
        {ready
          ? "Share these details to receive ACH credits and wires into your BizzMoney wallet."
          : "Your account is being opened. The routing and account numbers appear here in a few minutes."}
      </p>

      <div className={styles.fields}>
        <Field label="Account holder" action={<CopyButton value={account.holder} label="Account holder" />}>
          <span className="bm_truncate">{account.holder}</span>
        </Field>
        <Field
          label="Bank"
          action={
            <span className={styles.fieldIcon} aria-hidden>
              <IconBank size={16} />
            </span>
          }
        >
          <span className="bm_truncate">{account.bank}</span>
        </Field>
        {ready && (
          <>
            <Field label="Routing number (ABA)" action={<CopyButton value={account.routing} label="Routing number" />}>
              <span className={`bm_tabular ${styles.digits}`}>{account.routing}</span>
            </Field>
            <Field
              label="Account number"
              action={
                <>
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={toggle}
                    disabled={loading}
                    aria-label={revealed ? "Hide account number" : "Show account number"}
                    aria-pressed={revealed}
                  >
                    {revealed ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  </button>
                  <CopyButton value={fullNumber} label="Account number" />
                </>
              }
            >
              <span className={`bm_tabular ${styles.digits}`}>
                {revealed && number ? number : `•••• •••• ${account.last4}`}
              </span>
            </Field>
          </>
        )}
        <Field label="Account type" action={<Badge tone="brand">Checking</Badge>}>
          <span className="bm_truncate">Commercial operating</span>
        </Field>
        <Field label="Supported transfers">
          <span>ACH · Wire</span>
        </Field>
      </div>

      <p className={styles.notice}>
        <IconInfo size={18} className={styles.noticeIcon} />
        <span>
          <strong>Settlement times: </strong>
          {SETTLEMENT}
        </span>
      </p>
    </Panel>
  );
}
