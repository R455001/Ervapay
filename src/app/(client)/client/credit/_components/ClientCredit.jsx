"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Tabs from "@/components/ui/Tabs/Tabs";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import ScoreGauge from "@/components/data/charts/ScoreGauge";
import ScoreHistory from "@/components/data/charts/ScoreHistory";
import { IconBank, IconCalendar, IconCard, IconWallet } from "@/components/icons";
import { SCORE_BANDS, scoreBand } from "@/lib/credit/score";
import { formatMoney } from "@/lib/utils/format";
import styles from "./credit.module.css";

const REPAY = {
  paid: { tone: "success", label: "Paid" },
  scheduled: { tone: "neutral", label: "Scheduled" },
  late: { tone: "danger", label: "Late" },
};

function RequestLimit({ client, agencyName, onSent }) {
  const schema = z.object({
    limit: z
      .number({ error: "Enter the limit you need" })
      .nullable()
      .refine(
        (v) => v > client.credit.limit,
        `Ask for more than your current ${formatMoney(client.credit.limit, { decimals: 0 })}`,
      ),
    reason: z.string().trim().min(5, "Tell your agency what it's for").max(200, "Keep it under 200 characters"),
  });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { limit: null, reason: "" } });
  const [open, setOpen] = useState(false);

  return (
    <Modal
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
      trigger={<Button variant="secondary">Ask for a higher limit</Button>}
      title="Ask for a higher limit"
      description={`${agencyName} decides, based on your BizzScore and their own funds.`}
      as="form"
      onSubmit={handleSubmit(async (v) => {
        await new Promise((r) => setTimeout(r, 400)); // BE-6: limit request → agency
        onSent(v);
        setOpen(false);
        reset();
      })}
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
        <dl className={styles.mini}>
          <div>
            <dt>Current limit</dt>
            <dd className="bm_tabular">{formatMoney(client.credit.limit, { decimals: 0 })}</dd>
          </div>
          <div>
            <dt>Wallet</dt>
            <dd className="bm_tabular">{formatMoney(client.wallet)}</dd>
          </div>
          <div>
            <dt>BizzScore</dt>
            <dd className="bm_tabular">
              {client.score} · {scoreBand(client.score).label}
            </dd>
          </div>
        </dl>
        <Field label="New limit" error={errors.limit?.message}>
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
        <Field label="What it's for" error={errors.reason?.message}>
          {(a11y) => (
            <TextInput {...a11y} {...register("reason")} placeholder="e.g. Holiday campaigns on Meta and Google" />
          )}
        </Field>
      </div>
    </Modal>
  );
}

function ScoreTab({ client, factors, history, tips, agencyName }) {
  const band = scoreBand(client.score);
  const next = [...SCORE_BANDS].reverse().find((b) => b.min > client.score);
  return (
    <div className={styles.grid}>
      <Panel title="Your BizzScore" description="Updated every day from your ad results and repayments.">
        <div className={styles.hero}>
          <ScoreGauge score={client.score} />
          <div className={styles.heroText}>
            <Badge tone={band.tone} dot>
              {band.label}
            </Badge>
            {next && (
              <p>
                <strong className="bm_tabular">{next.min - client.score} points</strong> to {next.label}
              </p>
            )}
            <p className={styles.muted}>Updated today</p>
          </div>
        </div>
        <ul className={styles.bands} aria-label="Score bands">
          {[...SCORE_BANDS].reverse().map((b, i, all) => (
            <li key={b.label} data-current={b.label === band.label || undefined}>
              <strong>{b.label}</strong>
              <span className="bm_tabular">
                {b.min}–{all[i + 1] ? all[i + 1].min - 1 : 900}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.muted}>{agencyName} sees this score and uses it to set your credit limit.</p>
      </Panel>

      <Panel title="What makes your score">
        <ul className={styles.factors}>
          {factors.map((f) => (
            <li key={f.id}>
              <span className={styles.factorHead}>
                <strong>{f.label}</strong>
                <span className={`bm_tabular ${styles.weight}`}>{f.weight}% of score</span>
              </span>
              <span
                className={styles.track}
                role="meter"
                aria-label={`${f.label}: ${Math.round(f.score * 100)} of 100`}
                aria-valuenow={Math.round(f.score * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${f.score * 100}%` }} />
              </span>
              <span className={styles.muted}>{f.text}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Score history" description="Last 6 months">
        <ScoreHistory data={history} label="BizzScore by month, last 6 months" />
      </Panel>

      <Panel title="How to raise it">
        <ol className={styles.tips}>
          {tips.map((t, i) => (
            <li key={t.title}>
              <span className={styles.tipNumber} aria-hidden>
                {i + 1}
              </span>
              <span className={styles.stack}>
                <strong>{t.title}</strong>
                <span className={styles.muted}>{t.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

function CreditTab({ client, credit, agencyName }) {
  const [requests, setRequests] = useState([]);
  const available = client.credit.limit - client.credit.used;
  const used = client.credit.limit ? Math.round((client.credit.used / client.credit.limit) * 100) : 0;
  const next = credit.repayments.find((r) => r.status === "scheduled");

  const repayColumns = [
    { key: "due", header: "Due", render: (r) => <span className="bm_tabular">{r.due}</span> },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatMoney(r.amount)}</span>,
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      render: (r) => (
        <Badge tone={REPAY[r.status].tone} dot>
          {REPAY[r.status].label}
        </Badge>
      ),
    },
  ];
  const activityColumns = [
    { key: "date", header: "Date", render: (a) => <span className="bm_tabular">{a.date}</span> },
    { key: "text", header: "What happened", render: (a) => a.text },
    {
      key: "amount",
      header: "Credit used",
      align: "right",
      render: (a) =>
        a.amount ? (
          <span className={`bm_tabular ${styles.amount}`} data-down={a.amount < 0 || undefined}>
            {a.amount > 0 ? "+" : "−"}
            {formatMoney(Math.abs(a.amount))}
          </span>
        ) : (
          <span className="bm_text_muted">—</span>
        ),
    },
  ];

  if (!client.credit.limit)
    return (
      <Callout>
        {agencyName} hasn&apos;t given you credit yet. It&apos;s based on your BizzScore — ask them when you&apos;re
        ready.
      </Callout>
    );

  return (
    <div className={styles.stackLg}>
      <section className={styles.kpis} aria-label="Your credit">
        <StatCard
          label="Credit limit"
          value={formatMoney(client.credit.limit, { decimals: 0 })}
          icon={IconBank}
          note={`From ${agencyName}`}
        />
        <StatCard
          label="Used"
          value={formatMoney(client.credit.used)}
          icon={IconCard}
          glow="info"
          note={`${used}% of your limit`}
        />
        <StatCard label="Available" value={formatMoney(available)} icon={IconWallet} glow="success" />
        <StatCard
          label="Next repayment"
          value={next ? formatMoney(next.amount) : "—"}
          icon={IconCalendar}
          note={next ? `${next.due} · from your wallet` : "Nothing due"}
        />
      </section>

      <Panel
        title="Limit used"
        actions={
          <RequestLimit
            client={client}
            agencyName={agencyName}
            onSent={(v) => {
              setRequests((list) => [{ ...v, id: Date.now() }, ...list]);
              toast.success("Request sent", {
                description: `${agencyName} will review a ${formatMoney(v.limit, { decimals: 0 })} limit.`,
              });
            }}
          />
        }
      >
        <span
          className={styles.usage}
          role="meter"
          aria-label="Credit used"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${used}%` }} />
        </span>
        <p className={`bm_tabular ${styles.usageText}`}>
          <span>
            <strong>{formatMoney(client.credit.used)}</strong> used
          </span>
          <span>
            <strong>{formatMoney(available)}</strong> available
          </span>
        </p>
        <Callout>Credit only works on your ad cards. Repayments come out of your wallet automatically.</Callout>
        {requests.map((r) => (
          <p key={r.id} className={styles.pending}>
            Request for {formatMoney(r.limit, { decimals: 0 })} — waiting for {agencyName}
          </p>
        ))}
      </Panel>

      <div className={styles.grid}>
        <Panel title="Repayments">
          <DataTable caption="Repayments" columns={repayColumns} rows={credit.repayments} />
        </Panel>
        <Panel title="Activity">
          <DataTable caption="Credit activity" columns={activityColumns} rows={credit.activity} />
        </Panel>
      </div>
    </div>
  );
}

export default function ClientCredit({ client, credit, factors, history, tips, agencyName }) {
  return (
    <div className={styles.page}>
      <Tabs
        label="Credit"
        tabs={[
          {
            value: "score",
            label: "BizzScore",
            content: (
              <ScoreTab client={client} factors={factors} history={history} tips={tips} agencyName={agencyName} />
            ),
          },
          {
            value: "credit",
            label: "Credit",
            content: <CreditTab client={client} credit={credit} agencyName={agencyName} />,
          },
        ]}
      />
    </div>
  );
}
