"use client";

import { DropdownMenu } from "radix-ui";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import { IconBank, IconCheck, IconInfo, IconMoreVertical } from "@/components/icons";
import styles from "./banks.module.css";

const linkedOn = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** One linked bank. `canManage` (business.manage) shows the actions. */
export default function BankCard({ bank, canManage, busy, onSetDefault, onRemove }) {
  const verifying = bank.status === "verifying";

  return (
    <article className={`bm_glass ${styles.card}`} data-attention={verifying || undefined}>
      <header className={styles.cardHead}>
        <span className={styles.bankIcon} aria-hidden>
          <IconBank size={20} />
        </span>
        <div className={styles.cardTitle}>
          <h2 className="bm_truncate">{bank.bank}</h2>
          <div className={styles.badges}>
            {verifying ? (
              <Badge tone="warning" dot>
                Confirm deposits
              </Badge>
            ) : (
              <Badge tone="success" dot>
                Verified
              </Badge>
            )}
            {bank.isDefault && <Badge tone="brand">Default</Badge>}
          </div>
        </div>

        {canManage && (
          // modal={false}: the Remove item opens a dialog; a modal menu would leave the page unclickable
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger
              className={styles.menuButton}
              aria-label={`More actions for ${bank.bank} •••• ${bank.last4}`}
            >
              <IconMoreVertical size={18} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className={styles.menu} align="end" sideOffset={6}>
                {!bank.isDefault && !verifying && (
                  <DropdownMenu.Item className={styles.menuItem} onSelect={onSetDefault}>
                    Set as default
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Item className={`${styles.menuItem} ${styles.danger}`} onSelect={onRemove}>
                  Remove bank
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </header>

      <dl className={styles.details}>
        <div>
          <dt>{bank.account}</dt>
          <dd className="bm_tabular">•••• {bank.last4}</dd>
        </div>
        <div>
          <dt>Routing</dt>
          <dd className="bm_tabular">{bank.routingLast4 ? `•••• ${bank.routingLast4}` : "—"}</dd>
        </div>
        <div>
          <dt>Transfers</dt>
          <dd>{bank.rails}</dd>
        </div>
      </dl>

      {verifying && (
        <p className={styles.attention}>
          <IconInfo size={16} />
          Two small deposits arrive in 1–2 business days. Confirm their amounts to start using this bank.
        </p>
      )}

      <footer className={styles.cardFoot}>
        <span className={styles.synced}>Linked {linkedOn(bank.linkedAt)}</span>
        {verifying ? (
          bank.verifyUrl &&
          canManage && (
            <Button size="sm" href={bank.verifyUrl} target="_blank" rel="noopener noreferrer">
              Confirm deposits
            </Button>
          )
        ) : bank.isDefault ? (
          <span className={styles.isDefault}>
            <IconCheck size={14} strokeWidth={2.4} />
            Default for transfers
          </span>
        ) : (
          canManage && (
            <Button size="sm" variant="secondary" onClick={onSetDefault} disabled={busy}>
              Set as default
            </Button>
          )
        )}
      </footer>
    </article>
  );
}
