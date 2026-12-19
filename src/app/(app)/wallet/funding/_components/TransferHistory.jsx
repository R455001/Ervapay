import Panel from "@/components/data/Panel/Panel";
import { StatusBadge } from "@/components/ui/Badge/Badge";
import { IconArrowDownLeft, IconArrowUpRight } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "../../_components/wallet.module.css";

/** Why Stripe stopped a transfer, in plain words (Stripe failure / return codes). */
const REASONS = {
  insufficient_funds: "The bank account didn't have enough money",
  account_closed: "The bank account is closed",
  no_account: "The bank couldn't find this account",
  invalid_account_number: "The account number is wrong",
  debit_not_authorized: "The bank didn't allow this debit",
};

const when = (d) =>
  `${new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  })} ET`;

/** Add funds + withdrawals started in BizzMoney, newest first. Server component. */
export default function TransferHistory({ transfers }) {
  return (
    <Panel title="Transfers" eyebrow="Add funds and withdrawals">
      <ul className={styles.ledger}>
        {transfers.map((t) => {
          const incoming = t.direction === "in";
          const Icon = incoming ? IconArrowDownLeft : IconArrowUpRight;
          const reason = t.failureReason && (REASONS[t.failureReason] ?? "Stopped by the bank or our partner");
          const meta = [
            when(t.createdAt),
            `${incoming ? "From" : "To"} ${t.bankName} •••• ${t.last4}`,
            t.note,
            reason && t.status !== "completed" ? reason : null,
          ];
          return (
            <li key={t.id} className={styles.ledgerRow}>
              <span className={`${styles.ledgerIcon} ${incoming ? styles.success : styles.danger}`} aria-hidden>
                <Icon size={16} />
              </span>
              <div className={styles.ledgerText}>
                <p className={`bm_truncate ${styles.ledgerTitle}`}>{incoming ? "Added from bank" : "Withdrawal"}</p>
                <p className={`bm_truncate ${styles.ledgerMeta}`}>{meta.filter(Boolean).join(" · ")}</p>
              </div>
              <div className={styles.ledgerAmount}>
                <p className={`bm_tabular ${incoming ? styles.credit : ""}`}>
                  {formatMoney(incoming ? t.amount : -t.amount, { sign: true })}
                </p>
                <StatusBadge status={t.status} />
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
