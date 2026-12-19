"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import { StatusBadge } from "@/components/ui/Badge/Badge";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import CardFace from "@/components/domain/cards/CardFace";
import { IconCard, IconEye, IconLock, IconPlus } from "@/components/icons";
import { AD_PLATFORMS, platformById } from "@/lib/ads/platforms";
import { formatMoney } from "@/lib/utils/format";
import styles from "./client-pages.module.css";

// Demo only: a test-style number from the last 4. BE-3 shows the real number
// through Stripe Issuing Elements (never through our API).
const demoNumber = (last4) => `400000123456${last4}`;

const requestSchema = z.object({
  platform: z.string().min(1, "Choose the platform it's for"),
  nickname: z.string().trim().min(2, "Give the card a name"),
  limit: z
    .number({ error: "Enter a monthly limit" })
    .nullable()
    .refine((v) => v > 0, "Enter a monthly limit"),
});

function RequestCardDialog({ agencyName, onSent }) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(requestSchema), defaultValues: { platform: "", nickname: "", limit: 5000 } });

  async function submit(values) {
    await new Promise((r) => setTimeout(r, 400)); // BE-4: card request → agency approves and issues
    onSent(values);
    reset();
  }

  return (
    <Modal
      trigger={
        <Button icon={<IconPlus size={18} />} variant="secondary">
          Request a card
        </Button>
      }
      title={`Request a card from ${agencyName}`}
      description="Cards are issued by your agency. They'll see this request and set the final limit."
      as="form"
      onSubmit={handleSubmit(submit)}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button type="submit" loading={isSubmitting}>
            Send request
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <Field label="For which platform" error={errors.platform?.message}>
          {(a11y) => (
            <Controller
              control={control}
              name="platform"
              render={({ field }) => (
                <Select
                  {...a11y}
                  block
                  label="Platform"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Choose a platform"
                  options={AD_PLATFORMS.map((p) => ({ value: p.id, label: p.label }))}
                />
              )}
            />
          )}
        </Field>
        <Field label="Card name" error={errors.nickname?.message}>
          {(a11y) => <TextInput {...a11y} {...register("nickname")} placeholder="e.g. LinkedIn – B2B" />}
        </Field>
        <Field label="Monthly limit you need" error={errors.limit?.message}>
          {(a11y) => (
            <Controller
              control={control}
              name="limit"
              render={({ field }) => (
                <AmountInput
                  {...a11y}
                  ref={field.ref}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}

/** Card number for pasting into an ad platform. Hidden again when closed. */
function CardDetails({ card, holder, onClose }) {
  const number = demoNumber(card.last4);
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={`${card.nickname} details`}
      description="Use these to add the card as a payment method in your ad account."
      size="sm"
    >
      <div className={styles.dialogBody}>
        <CardFace
          label={card.nickname}
          holder={holder}
          last4={card.last4}
          number={number}
          exp={card.exp}
          color={card.color}
        />
        <dl className={styles.facts}>
          <div>
            <dt>Card number</dt>
            <dd className="bm_tabular">
              {number.match(/.{1,4}/g).join(" ")} <CopyButton value={number} label="card number" />
            </dd>
          </div>
          <div>
            <dt>Expires</dt>
            <dd className="bm_tabular">{card.exp}</dd>
          </div>
          <div>
            <dt>CVV</dt>
            <dd className="bm_tabular">123</dd>
          </div>
        </dl>
        <p className={styles.sub}>Details are hidden again when you close this.</p>
      </div>
    </Modal>
  );
}

export default function ClientCards({ initialCards, adAccounts, agencyName, holder }) {
  const [cards, setCards] = useState(initialCards);
  const [showing, setShowing] = useState(null);
  const [requests, setRequests] = useState([]);

  const paysFor = (card) =>
    adAccounts.filter((a) => a.card === card.last4).map((a) => `${platformById(a.platform)?.label} – ${a.name}`);

  function toggleFreeze(card) {
    const frozen = card.status !== "frozen";
    setCards((list) => list.map((c) => (c.id === card.id ? { ...c, status: frozen ? "frozen" : "active" } : c)));
    toast.success(frozen ? `${card.nickname} frozen` : `${card.nickname} unfrozen`, {
      description: frozen ? "New payments are declined, including ads that are running." : "Payments work again.",
    });
  }

  const requestButton = (
    <RequestCardDialog
      agencyName={agencyName}
      onSent={(v) => {
        setRequests((list) => [{ ...v, id: Date.now() }, ...list]);
        toast.success("Card requested", { description: `${agencyName} will review it.` });
      }}
    />
  );

  if (!cards.length)
    return (
      <EmptyState
        icon={IconCard}
        title="No cards yet"
        description={`${agencyName} issues your cards. Ask for one for each ad account you run.`}
      >
        {requestButton}
      </EmptyState>
    );

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>
          Cards from {agencyName}. Use them as the payment method in your ad accounts. Limits are set by {agencyName}.
        </p>
        {requestButton}
      </div>

      {requests.length > 0 && (
        <ul className={styles.simpleList} aria-label="Card requests">
          {requests.map((q) => (
            <li key={q.id} className={`bm_glass ${styles.requestRow}`}>
              <strong>{q.nickname}</strong>
              <span className={styles.sub}>
                {platformById(q.platform)?.label} · {formatMoney(q.limit, { decimals: 0 })}/month
              </span>
              <span className={styles.pending}>Waiting for {agencyName}</span>
            </li>
          ))}
        </ul>
      )}

      <ul className={styles.cardGrid}>
        {cards.map((c) => {
          const used = Math.min(100, Math.round((c.spent / c.limit) * 100));
          const frozen = c.status === "frozen";
          const pays = paysFor(c);
          return (
            <li key={c.id} className={`bm_glass ${styles.cardTile}`}>
              <CardFace
                label={c.nickname}
                holder={holder}
                last4={c.last4}
                exp={c.exp}
                color={c.color}
                frozen={frozen}
              />
              <div className={styles.cardTitle}>
                <strong>{c.nickname}</strong>
                <StatusBadge status={c.status} />
              </div>
              <div className={styles.cardSpend}>
                <span className="bm_tabular">
                  {formatMoney(c.spent, { decimals: 0 })}{" "}
                  <span className="bm_text_muted">/ {formatMoney(c.limit, { decimals: 0 })} this month</span>
                </span>
                <span
                  className={styles.track}
                  data-high={used >= 90 || undefined}
                  role="meter"
                  aria-label={`${c.nickname}: ${used}% of limit used`}
                  aria-valuenow={used}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${used}%` }} />
                </span>
                <span className={styles.sub}>Resets in {c.resetsIn}</span>
              </div>
              <p className={styles.sub}>
                {pays.length ? `Pays for: ${pays.join(", ")}` : "Not used by an ad account yet"}
              </p>
              <div className={styles.cardActions}>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<IconEye size={14} />}
                  onClick={() => setShowing(c)}
                  disabled={frozen}
                >
                  Show details
                </Button>
                <Button size="sm" variant="ghost" icon={<IconLock size={14} />} onClick={() => toggleFreeze(c)}>
                  {frozen ? "Unfreeze" : "Freeze"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {showing && <CardDetails card={showing} holder={holder} onClose={() => setShowing(null)} />}
    </div>
  );
}
