"use client";

import { useEffect, useState } from "react";
import Drawer from "@/components/ui/Drawer/Drawer";
import Tabs from "@/components/ui/Tabs/Tabs";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import { Skeleton } from "@/components/data/Skeleton/Skeleton";
import CardFace from "@/components/domain/cards/CardFace";
import EditLimitsDialog from "@/components/domain/cards/EditLimitsDialog";
import SecureCardDetails from "@/components/domain/cards/SecureCardDetails";
import { MerchantCell } from "@/components/domain/transactions/cells";
import { IconEye, IconEyeOff, IconLock, IconSliders } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import { PERIODS } from "@/lib/cards";
import { cardDetailsAction } from "@/lib/demo/actions/cards";
import { cardBadge, spentLabel } from "./CardTile";
import styles from "./cards.module.css";

const date = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const dateTime = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Stripe merchant category → the icon MerchantCell shows. */
const kindOf = (category) =>
  category === "advertising_services"
    ? "ads"
    : /airline|hotel|car_rental|travel/.test(category ?? "")
      ? "travel"
      : /network|information_retrieval/.test(category ?? "")
        ? "hosting"
        : "software";

const periodLimitLabel = (period) =>
  period === "day"
    ? "Daily limit remaining"
    : period === "lifetime"
      ? "Lifetime limit remaining"
      : "Monthly limit remaining";

function DetailList({ items }) {
  return (
    <dl className={styles.dlist}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Card detail drawer (C8). Payments + history load when it opens (keyed per card by the parent). */
export default function CardDrawer({
  card,
  holder,
  can,
  canReveal,
  busy,
  open,
  onOpenChange,
  onToggleFreeze,
  onCancel,
  onSaveLimits,
}) {
  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState(null);

  const cardId = card?.id;
  useEffect(() => {
    if (!cardId) return;
    let live = true;
    cardDetailsAction(cardId).then((res) => live && setDetails(res));
    return () => {
      live = false;
    };
  }, [cardId, card?.status, card?.limit, card?.period]);

  if (!card) return null;

  const frozen = card.status === "frozen";
  const cancelled = card.status === "cancelled";
  const pending = card.status === "pending";
  // Freezing and unfreezing are separate permissions (Finance can freeze, not unfreeze).
  const canToggle = frozen ? can.unfreeze : can.freeze;
  const remaining = Math.max(0, card.limit - card.spent);
  const used = card.limit ? card.spent / card.limit : 0;
  const payments = details?.payments ?? [];
  const spentTotal = payments.filter((p) => p.status !== "declined").reduce((s, p) => s - p.amount, 0);
  const periodName = PERIODS.find((p) => p.value === card.period)?.label.toLowerCase();

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        if (!o) setRevealed(false);
        onOpenChange(o);
      }}
      title="Card details"
      footer={
        !cancelled && (
          <div className={styles.limitFoot}>
            <div className={styles.limitRow}>
              <span className="bm_text_muted">{periodLimitLabel(card.period)}</span>
              <span className="bm_tabular">
                <strong>{formatMoney(remaining)}</strong>{" "}
                <span className="bm_text_muted">of {formatMoney(card.limit, { decimals: 0 })}</span>
              </span>
            </div>
            <div className={styles.track} aria-hidden>
              <span
                className={styles.fill}
                data-tone={used >= 0.9 ? "high" : "ok"}
                style={{ width: `${Math.min(100, used * 100)}%` }}
              />
            </div>
            <div className={styles.limitRow}>
              <span className="bm_text_muted">{card.resetsIn ? `Resets in ${card.resetsIn}` : "Never resets"}</span>
              <span className={`bm_tabular ${used >= 0.8 ? styles.noteHigh : "bm_text_muted"}`}>
                {(used * 100).toFixed(1)}% used
              </span>
            </div>
          </div>
        )
      }
    >
      <div className={styles.drawerFace}>
        <CardFace
          label={card.nickname}
          holder={holder.name}
          last4={card.last4}
          exp={card.exp}
          color={card.color}
          frozen={frozen}
          cancelled={cancelled}
        />
        {revealed && <SecureCardDetails cardId={card.id} />}
      </div>

      <div className={styles.drawerTitle}>
        <div>
          <h3>{card.nickname}</h3>
          <p className="bm_text_muted">
            {holder.name} · {holder.team}
          </p>
        </div>
        <StatusBadge status={cardBadge(card.status)} />
      </div>

      {pending && (
        <Callout>
          Waiting for {holder.name} to accept the Stripe Issuing cardholder terms. They see a prompt on their Cards
          page; the card goes live as soon as they accept.
        </Callout>
      )}

      {!cancelled && !pending && (canToggle || canReveal || can.edit) && (
        <div className={styles.drawerActions}>
          {canToggle && (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconLock size={16} />}
              onClick={onToggleFreeze}
              disabled={busy}
            >
              {frozen ? "Unfreeze" : "Freeze"}
            </Button>
          )}
          {canReveal && (
            <Button
              variant="secondary"
              size="sm"
              icon={revealed ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              onClick={() => setRevealed((v) => !v)}
              aria-pressed={revealed}
            >
              {revealed ? "Hide details" : "Show details"}
            </Button>
          )}
          {can.edit && (
            <Button variant="secondary" size="sm" icon={<IconSliders size={16} />} onClick={() => setEditing(true)}>
              Edit limits
            </Button>
          )}
        </div>
      )}

      <Tabs
        label="Card information"
        defaultValue="transactions"
        tabs={[
          {
            value: "about",
            label: "About",
            content: (
              <DetailList
                items={[
                  ["Type", "Virtual · Visa"],
                  ["Cardholder", holder.name],
                  ["Team", holder.team],
                  [pending ? "Requested" : "Issued", date(card.issued)],
                  ["Expires", card.exp],
                  ["Card number", pending ? "After the cardholder accepts" : `•••• ${card.last4}`],
                ]}
              />
            ),
          },
          {
            value: "transactions",
            label: "Transactions",
            count: details ? payments.length : undefined,
            content: (
              <div className={styles.txWrap}>
                {!details ? (
                  <div className={styles.txLoading} aria-busy="true" aria-label="Loading payments">
                    <Skeleton height={44} />
                    <Skeleton height={44} />
                  </div>
                ) : details.error ? (
                  <Callout tone="warning">{details.error}</Callout>
                ) : (
                  <>
                    <p className={styles.txSummary}>
                      <span className="bm_text_muted">{payments.length} payments</span>
                      <span className="bm_tabular">
                        Spent <strong>{formatMoney(spentTotal)}</strong>
                      </span>
                    </p>
                    {payments.length === 0 ? (
                      <p className={styles.txEmpty}>No payments on this card yet.</p>
                    ) : (
                      <ul className={styles.txList}>
                        {payments.map((p) => (
                          <li key={p.id} className={styles.txRow}>
                            <MerchantCell
                              row={{
                                merchant: p.merchant,
                                kind: kindOf(p.category),
                                detail: p.reason ? `${dateTime(p.at)} · ${p.reason}` : dateTime(p.at),
                              }}
                            />
                            <span className={styles.txEnd}>
                              <span className={`bm_tabular ${p.status === "declined" ? styles.declined : ""}`}>
                                {formatMoney(p.amount, { sign: true })}
                              </span>
                              <StatusBadge status={p.status} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </div>
            ),
          },
          {
            value: "limits",
            label: "Limits",
            content: (
              <DetailList
                items={[
                  ["Spend limit", `${formatMoney(card.limit, { decimals: 0 })} ${periodName}`],
                  [spentLabel(card.period), formatMoney(card.spent)],
                  [
                    "Allowed categories",
                    <span key="c" className={styles.chips}>
                      {card.categories.map((c) => (
                        <Badge key={c}>{c}</Badge>
                      ))}
                    </span>,
                  ],
                ]}
              />
            ),
          },
          {
            value: "history",
            label: "History",
            content: !details?.history ? (
              <div className={styles.txLoading} aria-busy="true" aria-label="Loading history">
                <Skeleton height={36} />
              </div>
            ) : (
              <ol className={styles.history}>
                {details.history.map((h) => (
                  <li key={h.id}>
                    <p>{h.text}</p>
                    <p className="bm_text_muted">
                      {h.by} · {dateTime(h.at)}
                    </p>
                  </li>
                ))}
              </ol>
            ),
          },
        ]}
      />
      {!cancelled && can.edit && (
        <Button variant="ghost" size="sm" className={styles.cancelLink} onClick={onCancel} disabled={busy}>
          Cancel card
        </Button>
      )}
      {editing && (
        <EditLimitsDialog
          card={card}
          onClose={() => setEditing(false)}
          onSave={async (limits) => {
            if (await onSaveLimits(limits)) setEditing(false);
          }}
        />
      )}
    </Drawer>
  );
}
