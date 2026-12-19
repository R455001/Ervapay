"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Field from "@/components/ui/Field/Field";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Switch from "@/components/ui/Switch/Switch";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconGift, IconMegaphone, IconWallet } from "@/components/icons";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney } from "@/lib/utils/format";
import styles from "./rewards.module.css";

const STATUS = {
  pending: { tone: "info", label: "Pending" },
  available: { tone: "success", label: "Available" },
  redeemed: { tone: "neutral", label: "Redeemed" },
};

export default function Cashback({ history: initialHistory, tiers, clients }) {
  const [history] = useState(initialHistory);
  const now = history[0];
  const [available, setAvailable] = useState(
    history.filter((h) => h.status === "available").reduce((s, h) => s + h.cashback, 0),
  );
  const [dest, setDest] = useState("credits");
  const [target, setTarget] = useState("agency");
  const [amount, setAmount] = useState(null);
  const [share, setShare] = useState({ on: false, percent: "20" });
  const [shareSaved, setShareSaved] = useState(share);
  const next = tiers.find((t) => t.from > now.spend);
  const max = tiers.at(-1).from * 1.25;
  const amountError = amount != null && amount > available ? `You have ${formatMoney(available)} to redeem` : null;

  function redeem() {
    setAvailable((a) => Math.round((a - amount) * 100) / 100);
    toast.success(`${formatMoney(amount)} redeemed`, {
      description:
        dest === "cash"
          ? "Added to your wallet."
          : target === "agency"
            ? "Ad credits added to your agency."
            : `Ad credits added to ${clients.find((c) => c.id === target)?.name}.`,
    });
    setAmount(null);
  }

  const columns = [
    { key: "month", header: "Month", render: (h) => <strong>{h.month}</strong> },
    {
      key: "spend",
      header: "Client card spend",
      align: "right",
      render: (h) => <span className="bm_tabular">{formatMoney(h.spend)}</span>,
    },
    { key: "tier", header: "Tier", render: (h) => `${h.tier.label} · ${h.tier.rate}%` },
    {
      key: "cashback",
      header: "Cashback",
      align: "right",
      render: (h) => <strong className={`bm_tabular ${styles.earned}`}>+{formatMoney(h.cashback)}</strong>,
    },
    {
      key: "status",
      header: "Status",
      render: (h) => (
        <Badge tone={STATUS[h.status].tone} dot>
          {STATUS[h.status].label}
        </Badge>
      ),
    },
    {
      key: "statement",
      header: <span className="bm_sr_only">Statement</span>,
      align: "right",
      render: (h) => (
        <button
          type="button"
          className={styles.link}
          onClick={() =>
            downloadCsv(
              `cashback-${h.month.toLowerCase()}.csv`,
              [h],
              [
                { header: "Month", value: (x) => x.month },
                { header: "Client card spend", value: (x) => x.spend.toFixed(2) },
                { header: "Tier", value: (x) => `${x.tier.label} ${x.tier.rate}%` },
                { header: "Cashback", value: (x) => x.cashback.toFixed(2) },
                { header: "Status", value: (x) => x.status },
              ],
            )
          }
        >
          Statement <span className="bm_sr_only">for {h.month}</span>
        </button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <section className={`bm_glass ${styles.hero}`} aria-labelledby="cashback-title">
          <p id="cashback-title" className={styles.label}>
            This month&apos;s cashback
          </p>
          <p className={`bm_tabular ${styles.big}`}>{formatMoney(now.cashback)}</p>
          <p className={styles.muted}>
            {now.tier.rate}% of {formatMoney(now.spend)} client card spend · becomes available about 30 days after the
            payments settle
          </p>
          <dl className={styles.split2}>
            <div>
              <dt>Available now</dt>
              <dd className="bm_tabular">{formatMoney(available)}</dd>
            </div>
            <div>
              <dt>Pending</dt>
              <dd className="bm_tabular">{formatMoney(now.cashback)}</dd>
            </div>
          </dl>
        </section>

        <section className={`bm_glass ${styles.hero}`} aria-labelledby="tier-title">
          <div className={styles.rowBetween}>
            <p id="tier-title" className={styles.label}>
              Your tier
            </p>
            <Badge tone="brand">
              {now.tier.label} · {now.tier.rate}%
            </Badge>
          </div>
          <span
            className={styles.tierTrack}
            role="meter"
            aria-label="Client card spend this month toward the next tier"
            aria-valuenow={Math.min(100, Math.round((now.spend / max) * 100))}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${Math.min(100, (now.spend / max) * 100)}%` }} />
            {tiers.slice(1).map((t) => (
              <i key={t.id} style={{ left: `${(t.from / max) * 100}%` }} aria-hidden />
            ))}
          </span>
          <ul className={styles.tiers}>
            {tiers.map((t) => (
              <li key={t.id} data-current={t.id === now.tier.id || undefined}>
                <strong>
                  {t.label} · {t.rate}%
                </strong>
                <span className="bm_tabular">
                  {t.to
                    ? `${formatMoney(t.from, { decimals: 0, compact: true })}–${formatMoney(t.to, { decimals: 0, compact: true })}`
                    : `${formatMoney(t.from, { decimals: 0, compact: true })}+`}
                </span>
              </li>
            ))}
          </ul>
          <p className={styles.muted}>
            {next
              ? `${formatMoney(next.from - now.spend, { decimals: 0 })} more client spend this month reaches ${next.label}.`
              : "You're on the top tier. Tiers reset on the 1st of each month."}
          </p>
        </section>
      </div>

      <div className={styles.split}>
        <Panel title="Redeem" description={`${formatMoney(available)} available`}>
          <div className={styles.form}>
            <ChoiceCards
              label="Redeem as"
              layout="grid"
              value={dest}
              onChange={setDest}
              options={[
                { value: "credits", label: "Ad credits", detail: "For your agency or a client", icon: IconMegaphone },
                { value: "cash", label: "Cash to wallet", detail: "Added to your wallet", icon: IconWallet },
              ]}
            />
            {dest === "credits" && (
              <Field label="Give the credits to">
                {(a11y) => (
                  <Select
                    {...a11y}
                    block
                    label="Give the credits to"
                    value={target}
                    onChange={setTarget}
                    options={[
                      { value: "agency", label: "Your agency" },
                      ...clients.map((c) => ({ value: c.id, label: c.name })),
                    ]}
                  />
                )}
              </Field>
            )}
            <Field label="Amount" error={amountError ?? undefined}>
              {(a11y) => (
                <AmountInput
                  {...a11y}
                  value={amount}
                  onChange={setAmount}
                  action={
                    <button type="button" className={styles.max} onClick={() => setAmount(available)}>
                      Max
                    </button>
                  }
                />
              )}
            </Field>
            <Button icon={<IconGift size={16} />} disabled={!amount || Boolean(amountError)} onClick={redeem}>
              Redeem {amount ? formatMoney(amount) : ""}
            </Button>
          </div>
        </Panel>

        <Panel
          title="Share with clients"
          description="Pass part of your cashback to each client as ad credits, from the cashback their spend earned."
        >
          <div className={styles.form}>
            <div className={styles.rowBetween}>
              <label htmlFor="share-on" className={styles.toggleTitle}>
                Share cashback with clients
              </label>
              <Switch id="share-on" checked={share.on} onChange={(on) => setShare((s) => ({ ...s, on }))} />
            </div>
            {share.on && (
              <fieldset className={styles.fieldset}>
                <legend className={styles.label}>Share</legend>
                <SegmentedControl
                  label="Share of cashback"
                  value={share.percent}
                  onChange={(v) => v && setShare((s) => ({ ...s, percent: v }))}
                  options={["10", "20", "50", "100"].map((p) => ({ value: p, label: `${p}%` }))}
                />
                <p className={styles.muted}>
                  Example: Northwind Outdoor spent {formatMoney(18450)} →{" "}
                  {formatMoney((18450 * now.tier.rate * Number(share.percent)) / 10000)} in ad credits for them this
                  month.
                </p>
              </fieldset>
            )}
            {JSON.stringify(share) !== JSON.stringify(shareSaved) && (
              <Button
                variant="secondary"
                onClick={() => {
                  setShareSaved(share);
                  toast.success(share.on ? `Sharing ${share.percent}% with clients` : "Not sharing cashback", {
                    description: share.on ? "Credits go to each client at month end." : undefined,
                  });
                }}
              >
                Save
              </Button>
            )}
          </div>
        </Panel>
      </div>

      <Panel title="History">
        <DataTable caption="Cashback history" columns={columns} rows={history.map((h) => ({ ...h, id: h.month }))} />
      </Panel>
    </div>
  );
}
