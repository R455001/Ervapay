"use client";

import { DropdownMenu } from "radix-ui";
import { StatusBadge } from "@/components/ui/Badge/Badge";
import CardFace from "@/components/domain/cards/CardFace";
import { IconMoreVertical } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./cards.module.css";

/** Card status → StatusBadge key (a pending card waits for its cardholder). */
export const cardBadge = (status) => (status === "pending" ? "awaiting" : status);

/** "Spent this month" / "today" / "in total" for the card's limit period. */
export const spentLabel = (period) =>
  period === "day" ? "Spent today" : period === "lifetime" ? "Spent in total" : "Spent this month";

/** Spent vs limit with a bar. Turns amber from 90% used. */
export function SpendBar({ card, compact = false }) {
  const used = card.limit ? Math.min(1, card.spent / card.limit) : 0;
  const tone = card.status !== "active" ? "off" : used >= 0.9 ? "high" : "ok";
  return (
    <div className={compact ? styles.spendCompact : styles.spend}>
      {!compact && (
        <div className={styles.spendRow}>
          <span className="bm_text_muted">{spentLabel(card.period)}</span>
          <span className="bm_tabular">
            <strong>{formatMoney(card.spent)}</strong>{" "}
            <span className="bm_text_muted">/ {formatMoney(card.limit, { decimals: 0 })}</span>
          </span>
        </div>
      )}
      {compact && (
        <span className="bm_tabular">
          {formatMoney(card.spent, { decimals: 0 })}{" "}
          <span className="bm_text_muted">/ {formatMoney(card.limit, { decimals: 0 })}</span>
        </span>
      )}
      <div
        className={styles.track}
        role="meter"
        aria-label="Limit used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(used * 100)}
      >
        <span className={styles.fill} data-tone={tone} style={{ width: `${used * 100}%` }} />
      </div>
    </div>
  );
}

export default function CardTile({ card, holder, can, busy, onOpen, onToggleFreeze, onCancel }) {
  const used = card.limit ? (card.spent / card.limit) * 100 : 0;
  const note =
    card.status === "pending"
      ? `Waiting for ${holder.name.split(" ")[0]} to accept the terms`
      : card.status === "frozen"
        ? "Frozen · payments are declined"
        : card.status === "cancelled"
          ? "Cancelled"
          : `${used.toFixed(1)}% of limit used`;
  const live = card.status === "active" || card.status === "frozen";

  return (
    <article className={`bm_glass ${styles.tile}`} data-status={card.status}>
      <CardFace
        last4={card.last4}
        exp={card.exp}
        color={card.color}
        frozen={card.status === "frozen"}
        cancelled={card.status === "cancelled"}
      />

      <div className={styles.tileHead}>
        <div className={styles.tileTitle}>
          <h2>
            {/* covers the whole tile (::after) so any click opens the card */}
            <button type="button" className={`bm_truncate ${styles.open}`} onClick={onOpen}>
              {card.nickname}
            </button>
          </h2>
          <p className="bm_truncate bm_text_muted">
            {holder.name} · {holder.team}
          </p>
        </div>
        <StatusBadge status={cardBadge(card.status)} />
      </div>

      <SpendBar card={card} />

      <footer className={styles.tileFoot}>
        <span className={`bm_tabular ${used >= 90 && card.status === "active" ? styles.noteHigh : ""}`}>{note}</span>
        {card.status !== "cancelled" && (
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger className={styles.menuButton} aria-label={`More actions for ${card.nickname}`}>
              <IconMoreVertical size={18} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className={styles.menu} align="end" sideOffset={6}>
                <DropdownMenu.Item className={styles.menuItem} onSelect={onOpen}>
                  Card details
                </DropdownMenu.Item>
                {live && (card.status === "frozen" ? can.unfreeze : can.freeze) && (
                  <DropdownMenu.Item className={styles.menuItem} disabled={busy} onSelect={onToggleFreeze}>
                    {card.status === "frozen" ? "Unfreeze card" : "Freeze card"}
                  </DropdownMenu.Item>
                )}
                {can.edit && (
                  <DropdownMenu.Item className={styles.menuItem} data-tone="danger" disabled={busy} onSelect={onCancel}>
                    Cancel card
                  </DropdownMenu.Item>
                )}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </footer>
    </article>
  );
}
