"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Switch from "@/components/ui/Switch/Switch";
import Menu from "@/components/ui/Menu/Menu";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { ClientMark, ScoreChip } from "@/components/domain/clients/ClientBits";
import { IconBank, IconCard, IconCheck, IconInfo, IconWallet } from "@/components/icons";
import { SCORE_BANDS, scoreBand } from "@/lib/credit/score";
import { formatMoney } from "@/lib/utils/format";
import styles from "./agency-credit.module.css";

const roundTo = (n, step = 100) => Math.round(n / step) * step;

/** Suggested limit from the rules: band multiple × average monthly spend (0 below the minimum score). */
export function suggestedLimit(row, policy) {
  if (row.score == null || row.score < policy.minScore) return 0;
  return roundTo(scoreBand(row.score).multiple * row.avgSpend);
}

const STATUS = {
  on_track: { tone: "success", label: "On track" },
  late: { tone: "danger", label: "Late" },
  paused: { tone: "neutral", label: "Paused" },
};

function SetLimitDialog({ row, policy, walletAvailable, onSave, onClose }) {
  const suggested = suggestedLimit(row, policy);
  const band = row.score != null ? scoreBand(row.score) : null;
  const [limit, setLimit] = useState(suggested || row.limit);
  const [when, setWhen] = useState("now");
  const [note, setNote] = useState("");
  const extra = (limit ?? 0) - row.limit;
  const error =
    limit == null
      ? "Enter a limit"
      : limit < row.used
        ? `Can't go below what's already used (${formatMoney(row.used)})`
        : extra > walletAvailable
          ? `Your wallet has ${formatMoney(walletAvailable)} available for new credit`
          : null;

  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={`Set credit limit for ${row.name}`}
      size="lg"
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button disabled={Boolean(error) || limit === row.limit} onClick={() => onSave(row, limit, when, note)}>
            Save limit
          </Button>
        </>
      }
    >
      <div className={styles.dialog}>
        <div className={styles.why}>
          <span className={styles.stack}>
            <span className={styles.label}>BizzScore</span>
            <ScoreChip score={row.score} />
          </span>
          <span className={styles.stack}>
            <span className={styles.label}>Suggested</span>
            <strong className="bm_tabular">{suggested ? formatMoney(suggested, { decimals: 0 }) : "No credit"}</strong>
            <span className={styles.muted}>
              {band && suggested
                ? `${band.label} · avg spend ${formatMoney(row.avgSpend, { decimals: 0 })} × ${band.multiple}`
                : `Score below your minimum of ${policy.minScore}`}
            </span>
          </span>
        </div>
        <Field label="New limit" error={error ?? undefined}>
          {(a11y) => <AmountInput {...a11y} value={limit} onChange={setLimit} />}
        </Field>
        <div className={styles.quick} role="group" aria-label="Quick limits">
          {[row.limit, suggested]
            .filter((v, i, a) => v > 0 && a.indexOf(v) === i)
            .map((v) => (
              <button
                key={v}
                type="button"
                className={styles.chip}
                aria-pressed={limit === v}
                onClick={() => setLimit(v)}
              >
                {formatMoney(v, { decimals: 0 })} {v === suggested ? "(suggested)" : "(current)"}
              </button>
            ))}
        </div>
        <div className={styles.row2}>
          <Field label="Starts">
            {(a11y) => (
              <Select
                {...a11y}
                block
                label="Starts"
                value={when}
                onChange={setWhen}
                options={[
                  { value: "now", label: "Right away" },
                  { value: "cycle", label: "Next repayment cycle (Dec 1)" },
                ]}
              />
            )}
          </Field>
          <Field label="Note (optional)" hint="Only your team sees it">
            {(a11y) => (
              <TextInput
                placeholder="e.g. Raised after Q4 results"
                {...a11y}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </Field>
        </div>
        <Callout>
          {extra >= 0
            ? `${formatMoney(extra)} more of your wallet can be lent to ${row.name}. Wallet available after: ${formatMoney(walletAvailable - extra)}.`
            : `Lowers what ${row.name} can borrow by ${formatMoney(-extra)}.`}
        </Callout>
      </div>
    </Modal>
  );
}

export default function AgencyCredit({ initialRows, initialPolicy, walletAvailable, repaidThisMonth }) {
  const [rows, setRows] = useState(initialRows);
  const [policy, setPolicy] = useState(initialPolicy);
  const [draft, setDraft] = useState(initialPolicy);
  const [editing, setEditing] = useState(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(policy);

  const given = rows.reduce((s, r) => s + r.limit, 0);
  const used = rows.reduce((s, r) => s + r.used, 0);
  const free = walletAvailable;

  function saveLimit(row, limit, when) {
    setRows((list) => list.map((r) => (r.id === row.id ? { ...r, limit } : r)));
    setEditing(null);
    toast.success(`${row.name}: limit ${formatMoney(limit, { decimals: 0 })}`, {
      description: when === "now" ? "They can use it right away." : "Starts with the next repayment cycle.",
    });
  }

  const columns = [
    {
      key: "client",
      header: "Client",
      render: (r) => (
        <span className={styles.client}>
          <ClientMark client={r} />
          <strong>{r.name}</strong>
        </span>
      ),
    },
    { key: "score", header: "BizzScore", render: (r) => <ScoreChip score={r.score} /> },
    {
      key: "suggested",
      header: "Suggested",
      align: "right",
      render: (r) => {
        const s = suggestedLimit(r, policy);
        return s ? (
          <span className={styles.stackEnd}>
            <span className="bm_tabular">{formatMoney(s, { decimals: 0 })}</span>
            {r.status !== "paused" &&
              s > r.limit &&
              (policy.autoApprove.on && s <= policy.autoApprove.upTo ? (
                <Badge tone="success">Auto-approved · Dec 1</Badge>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<IconCheck size={14} />}
                  onClick={() => setEditing(r)}
                  aria-label={`Review ${formatMoney(s, { decimals: 0 })} limit for ${r.name}`}
                >
                  Review
                </Button>
              ))}
          </span>
        ) : (
          <span className="bm_text_muted">Below minimum</span>
        );
      },
    },
    {
      key: "limit",
      header: "Limit",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatMoney(r.limit, { decimals: 0 })}</span>,
    },
    {
      key: "used",
      header: "Used",
      render: (r) => {
        const pct = r.limit ? Math.round((r.used / r.limit) * 100) : 0;
        return r.limit ? (
          <span className={styles.used}>
            <span className="bm_tabular">
              {formatMoney(r.used, { decimals: 0 })} <span className="bm_text_muted">· {pct}%</span>
            </span>
            <span
              className={styles.track}
              role="meter"
              aria-label={`${pct}% used`}
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${pct}%` }} />
            </span>
          </span>
        ) : (
          <span className="bm_text_muted">—</span>
        );
      },
    },
    {
      key: "next",
      header: "Next repayment",
      render: (r) =>
        r.nextRepay ? (
          <span className="bm_tabular">
            {formatMoney(r.nextRepay, { decimals: 0 })} · {r.nextDate}
          </span>
        ) : (
          <span className="bm_text_muted">—</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge tone={STATUS[r.status].tone} dot>
          {STATUS[r.status].label}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (r) => {
        const s = suggestedLimit(r, policy);
        return (
          <span className={styles.actions}>
            <Menu
              label={`Credit actions for ${r.name}`}
              items={[
                {
                  label: s > r.limit ? `Review suggested ${formatMoney(s, { decimals: 0 })}` : "Set limit",
                  onSelect: () => setEditing(r),
                },
                {
                  label: r.status === "paused" ? "Resume credit" : "Pause credit",
                  onSelect: () => {
                    setRows((list) =>
                      list.map((x) =>
                        x.id === r.id ? { ...x, status: x.status === "paused" ? "on_track" : "paused" } : x,
                      ),
                    );
                    toast.success(
                      r.status === "paused" ? `Credit resumed for ${r.name}` : `Credit paused for ${r.name}`,
                      {
                        description:
                          r.status === "paused"
                            ? undefined
                            : "They can't use credit until you resume it. Repayments continue.",
                      },
                    );
                  },
                },
              ]}
            />
          </span>
        );
      },
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Lend to your clients from your wallet. Credit only works on their ad cards and is repaid from their wallet.
      </p>

      <section className={styles.kpis} aria-label="Client credit">
        <StatCard
          label="Credit given"
          value={formatMoney(given, { decimals: 0 })}
          icon={IconBank}
          note={`${rows.filter((r) => r.limit).length} clients`}
        />
        <StatCard
          label="In use"
          value={formatMoney(used, { decimals: 0 })}
          icon={IconCard}
          glow="info"
          note={given ? `${Math.round((used / given) * 100)}% of given` : undefined}
        />
        <StatCard
          label="Repaid this month"
          value={formatMoney(repaidThisMonth, { decimals: 0 })}
          icon={IconCheck}
          glow="success"
        />
        <StatCard
          label="Overdue"
          value={formatMoney(
            rows.filter((r) => r.status === "late").reduce((s, r) => s + r.nextRepay, 0),
            { decimals: 0 },
          )}
          icon={IconInfo}
          note="No late repayments"
        />
      </section>

      <div className={styles.split}>
        <Panel
          title="Your credit rules"
          description="New suggestions use these. Existing limits don't change until you approve."
        >
          <div className={styles.rules}>
            <div className={styles.funding}>
              <IconWallet size={18} aria-hidden />
              <span>
                Credit comes from your wallet · <strong className="bm_tabular">{formatMoney(free)}</strong> available
              </span>
            </div>
            <fieldset className={styles.fieldset}>
              <legend className={styles.label}>Minimum BizzScore for credit</legend>
              <SegmentedControl
                label="Minimum BizzScore"
                value={String(draft.minScore)}
                onChange={(v) => v && setDraft((d) => ({ ...d, minScore: Number(v) }))}
                options={[
                  { value: "550", label: "550 · Fair" },
                  { value: "650", label: "650 · Good" },
                  { value: "750", label: "750 · Excellent" },
                ]}
              />
            </fieldset>
            <div className={styles.toggleRow}>
              <span className={styles.stack}>
                <label htmlFor="auto-approve" className={styles.toggleTitle}>
                  Auto-approve suggested limits
                </label>
                <span className={styles.muted}>Up to the amount below. Bigger ones wait for you.</span>
              </span>
              <Switch
                id="auto-approve"
                checked={draft.autoApprove.on}
                onChange={(on) => setDraft((d) => ({ ...d, autoApprove: { ...d.autoApprove, on } }))}
              />
            </div>
            {draft.autoApprove.on && (
              <Field label="Auto-approve up to">
                {(a11y) => (
                  <AmountInput
                    {...a11y}
                    value={draft.autoApprove.upTo}
                    onChange={(upTo) => setDraft((d) => ({ ...d, autoApprove: { ...d.autoApprove, upTo: upTo ?? 0 } }))}
                  />
                )}
              </Field>
            )}
            <div className={styles.row2}>
              <Field label="Fee on credit used (% a month)">
                {(a11y) => (
                  <TextInput
                    placeholder="1.5"
                    {...a11y}
                    inputMode="decimal"
                    value={draft.feePercent}
                    onChange={(e) => setDraft((d) => ({ ...d, feePercent: e.target.value.replace(/[^\d.]/g, "") }))}
                  />
                )}
              </Field>
              <fieldset className={styles.fieldset}>
                <legend className={styles.label}>Repayments</legend>
                <SegmentedControl
                  label="Repayment cycle"
                  value={draft.cycle}
                  onChange={(v) => v && setDraft((d) => ({ ...d, cycle: v }))}
                  options={[
                    { value: "weekly", label: "Weekly" },
                    { value: "monthly", label: "Monthly" },
                  ]}
                />
              </fieldset>
            </div>
            {dirty && (
              <div className={styles.saveRow}>
                <Button variant="ghost" onClick={() => setDraft(policy)}>
                  Discard
                </Button>
                <Button
                  onClick={() => {
                    setPolicy({ ...draft, feePercent: Number(draft.feePercent) || 0 });
                    toast.success("Credit rules saved");
                  }}
                >
                  Save rules
                </Button>
              </div>
            )}
          </div>
        </Panel>

        <Panel title="How limits are suggested">
          <table className={styles.matrix}>
            <caption className="bm_sr_only">Limit by score band</caption>
            <thead>
              <tr>
                <th scope="col">Band</th>
                <th scope="col">Limit</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_BANDS.map((b) => (
                <tr key={b.label} data-off={b.min < policy.minScore || undefined}>
                  <th scope="row">
                    <Badge tone={b.tone} dot>
                      {b.label}
                    </Badge>
                  </th>
                  <td>
                    {b.multiple && b.min >= policy.minScore ? `${b.multiple}× average monthly spend` : "No credit"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.muted}>Average monthly spend is the client&apos;s card spend over the last 3 months.</p>
        </Panel>
      </div>

      <Panel title="Clients">
        <DataTable caption="Client credit" columns={columns} rows={rows} emptyMessage="No clients yet." />
      </Panel>

      {editing && (
        <SetLimitDialog
          row={rows.find((r) => r.id === editing.id)}
          policy={policy}
          walletAvailable={free}
          onClose={() => setEditing(null)}
          onSave={saveLimit}
        />
      )}
    </div>
  );
}
