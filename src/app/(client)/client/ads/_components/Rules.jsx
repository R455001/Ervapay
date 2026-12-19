"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Drawer from "@/components/ui/Drawer/Drawer";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import Select from "@/components/ui/Select/Select";
import Switch from "@/components/ui/Switch/Switch";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import Menu from "@/components/ui/Menu/Menu";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconClock, IconPlus } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./rules.module.css";

const METRICS = [
  { value: "cpa", label: "CPA (cost per result)", money: true, needsValue: true },
  { value: "roas", label: "ROAS", money: false, needsValue: true },
  { value: "spend", label: "Spend today", money: true, needsValue: true },
  { value: "wallet", label: "Wallet balance", money: true, needsValue: true },
  { value: "rejected", label: "An ad is rejected", needsValue: false },
  { value: "declined", label: "A card payment is declined", needsValue: false },
];
const WINDOWS = [
  { value: "now", label: "right now" },
  { value: "today", label: "today" },
  { value: "3d", label: "for 3 days" },
  { value: "7d", label: "over 7 days" },
];
const ACTIONS = [
  { value: "pause", label: "Pause the ad group" },
  { value: "budget", label: "Change the budget" },
  { value: "alert", label: "Only send an alert" },
];

const metricOf = (id) => METRICS.find((m) => m.value === id);
const valueText = (r) => (metricOf(r.metric)?.money ? formatMoney(r.value, { decimals: 0 }) : `${r.value}×`);

/** Plain-language sentence for a rule — the same one the preview shows. */
export function ruleSentence(r) {
  const m = metricOf(r.metric);
  const when = !m?.needsValue
    ? `If ${m.label.toLowerCase()}`
    : `If ${m.label.split(" (")[0]} is ${r.op === "gt" ? "above" : "below"} ${valueText(r)} ${WINDOWS.find((w) => w.value === r.window)?.label ?? ""}`.trim();
  const then =
    r.action === "pause"
      ? "pause the ad group"
      : r.action === "budget"
        ? `${r.change >= 0 ? "raise" : "lower"} the daily budget by ${Math.abs(r.change)}%${r.cap ? ` (up to ${formatMoney(r.cap, { decimals: 0 })}/day)` : ""}`
        : "send an alert";
  return `${when}, ${then}.`;
}

const blank = {
  id: null,
  name: "",
  on: true,
  metric: "cpa",
  op: "gt",
  value: 30,
  window: "3d",
  action: "pause",
  change: 10,
  cap: 600,
  scope: "All active campaigns",
  email: true,
  inApp: true,
};

function RuleDrawer({ rule, campaigns, onClose, onSave }) {
  const [r, setR] = useState(rule);
  const set = (patch) => setR((x) => ({ ...x, ...patch }));
  const m = metricOf(r.metric);
  const nameError = !r.name.trim() ? "Name the rule" : null;
  const valueError = m.needsValue && !(Number(r.value) > 0) ? "Enter a number above 0" : null;
  const changeError = r.action === "budget" && !Number(r.change) ? "Enter a percentage" : null;
  const invalid = nameError || valueError || changeError || (!r.email && !r.inApp);

  return (
    <Drawer
      open
      onOpenChange={(v) => !v && onClose()}
      title={rule.id ? "Edit rule" : "Create rule"}
      footer={
        <div className={styles.drawerFoot}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={Boolean(invalid)} onClick={() => onSave(r)}>
            {rule.id ? "Save rule" : "Create and turn on"}
          </Button>
        </div>
      }
    >
      <div className={styles.drawerBody}>
        <Field label="Rule name" error={nameError && r.name !== rule.name ? nameError : undefined}>
          {(a11y) => (
            <TextInput
              {...a11y}
              value={r.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="e.g. Pause high CPA"
            />
          )}
        </Field>

        <fieldset className={styles.block}>
          <legend className={styles.blockTitle}>If</legend>
          <Field label="Metric">
            {(a11y) => (
              <Select
                {...a11y}
                block
                label="Metric"
                value={r.metric}
                onChange={(metric) => set({ metric, action: metricOf(metric).needsValue ? r.action : "alert" })}
                options={METRICS}
              />
            )}
          </Field>
          {m.needsValue && (
            <div className={styles.row2}>
              <Field label="Is">
                {(a11y) => (
                  <Select
                    {...a11y}
                    block
                    label="Is"
                    value={r.op}
                    onChange={(op) => set({ op })}
                    options={[
                      { value: "gt", label: "Above" },
                      { value: "lt", label: "Below" },
                    ]}
                  />
                )}
              </Field>
              <Field label={m.money ? "Amount ($)" : "Value"} error={valueError ?? undefined}>
                {(a11y) => (
                  <TextInput
                    placeholder={m.money ? "50" : "2.5"}
                    {...a11y}
                    inputMode="decimal"
                    value={r.value}
                    onChange={(e) => set({ value: e.target.value.replace(/[^\d.]/g, "") })}
                  />
                )}
              </Field>
            </div>
          )}
          {m.needsValue && r.metric !== "wallet" && (
            <Field label="Time window">
              {(a11y) => (
                <Select
                  {...a11y}
                  block
                  label="Time window"
                  value={r.window}
                  onChange={(window) => set({ window })}
                  options={WINDOWS.filter((w) => w.value !== "now").map((w) => ({
                    ...w,
                    label: w.label[0].toUpperCase() + w.label.slice(1),
                  }))}
                />
              )}
            </Field>
          )}
        </fieldset>

        <fieldset className={styles.block}>
          <legend className={styles.blockTitle}>Then</legend>
          <Field label="Action">
            {(a11y) => (
              <Select
                {...a11y}
                block
                label="Action"
                value={r.action}
                onChange={(action) => set({ action })}
                options={m.needsValue && r.metric !== "wallet" ? ACTIONS : ACTIONS.filter((a) => a.value === "alert")}
              />
            )}
          </Field>
          {r.action === "budget" && (
            <div className={styles.row2}>
              <Field label="Change (%)" hint="Use a minus to lower it" error={changeError ?? undefined}>
                {(a11y) => (
                  <TextInput
                    placeholder="20"
                    {...a11y}
                    inputMode="numeric"
                    value={r.change}
                    onChange={(e) => set({ change: e.target.value.replace(/[^\d-]/g, "") })}
                  />
                )}
              </Field>
              <Field label="Max daily budget ($)">
                {(a11y) => (
                  <TextInput
                    placeholder="500"
                    {...a11y}
                    inputMode="numeric"
                    value={r.cap ?? ""}
                    onChange={(e) => set({ cap: Number(e.target.value.replace(/\D/g, "")) || null })}
                  />
                )}
              </Field>
            </div>
          )}
        </fieldset>

        <fieldset className={styles.block}>
          <legend className={styles.blockTitle}>Applies to</legend>
          <Field label="Campaigns">
            {(a11y) => (
              <Select
                {...a11y}
                block
                label="Campaigns"
                value={r.scope}
                onChange={(scope) => set({ scope })}
                options={["All active campaigns", ...campaigns].map((c) => ({ value: c, label: c }))}
              />
            )}
          </Field>
        </fieldset>

        <fieldset className={styles.block}>
          <legend className={styles.blockTitle}>Tell me by</legend>
          <Checkbox checked={r.email} onChange={(email) => set({ email })}>
            Email
          </Checkbox>
          <Checkbox checked={r.inApp} onChange={(inApp) => set({ inApp })}>
            In-app notification
          </Checkbox>
          {!r.email && !r.inApp && <p className={styles.error}>Pick at least one way to be told.</p>}
        </fieldset>

        <p className={styles.preview} aria-live="polite">
          <span className={styles.previewLabel}>This rule will:</span>{" "}
          {ruleSentence({ ...r, value: Number(r.value), change: Number(r.change) })}
        </p>
      </div>
    </Drawer>
  );
}

export default function Rules({ initialRules, activity: initialActivity, campaigns }) {
  const [rules, setRules] = useState(initialRules.map((r) => ({ email: true, inApp: true, ...r })));
  const [activity, setActivity] = useState(initialActivity);
  const [editing, setEditing] = useState(null);

  function save(r) {
    const rule = { ...r, value: Number(r.value), change: Number(r.change), lastRun: r.lastRun ?? "Not run yet" };
    if (r.id) setRules((list) => list.map((x) => (x.id === r.id ? rule : x)));
    else setRules((list) => [{ ...rule, id: `r-${Date.now()}`, on: true }, ...list]);
    setEditing(null);
    toast.success(r.id ? "Rule saved" : "Rule created", { description: "It runs at the next hourly check." });
  }

  const columns = [
    { key: "when", header: "When", render: (a) => <span className="bm_tabular">{a.when}</span> },
    { key: "rule", header: "Rule", render: (a) => <strong>{a.rule}</strong> },
    { key: "did", header: "What it did", render: (a) => a.did },
    {
      key: "undo",
      header: <span className="bm_sr_only">Undo</span>,
      align: "right",
      render: (a) =>
        a.undo ? (
          <button
            type="button"
            className={styles.link}
            onClick={() => {
              setActivity((list) =>
                list.map((x) => (x.id === a.id ? { ...x, undo: false, did: `${x.did} — undone` } : x)),
              );
              toast.success("Undone");
            }}
          >
            Undo
          </button>
        ) : null,
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>
          <IconClock size={14} aria-hidden /> Rules check your campaigns every hour and act for you.
        </p>
        <Button icon={<IconPlus size={18} />} onClick={() => setEditing(blank)}>
          Create rule
        </Button>
      </div>

      <ul className={styles.rules} aria-label="Rules">
        {rules.map((r) => (
          <li key={r.id} className={`bm_glass ${styles.rule}`} data-off={!r.on || undefined}>
            <div className={styles.ruleHead}>
              <strong className={styles.ruleName}>{r.name}</strong>
              <Badge tone={r.on ? "success" : "neutral"} dot>
                {r.on ? "On" : "Off"}
              </Badge>
              <Switch
                checked={r.on}
                aria-label={`${r.name} on`}
                onChange={(on) => {
                  setRules((list) => list.map((x) => (x.id === r.id ? { ...x, on } : x)));
                  toast.success(on ? `${r.name} turned on` : `${r.name} turned off`);
                }}
              />
              <Menu
                label={`Actions for ${r.name}`}
                items={[
                  { label: "Edit", onSelect: () => setEditing(r) },
                  {
                    label: "Run now",
                    disabled: !r.on,
                    onSelect: () => toast.success(`${r.name} checked`, { description: "Nothing matched right now." }),
                  },
                  "separator",
                  {
                    label: "Delete",
                    tone: "danger",
                    onSelect: () => {
                      setRules((list) => list.filter((x) => x.id !== r.id));
                      toast.success("Rule deleted");
                    },
                  },
                ]}
              />
            </div>
            <p className={styles.sentence}>{ruleSentence(r)}</p>
            <p className={styles.meta}>
              <span>Applies to: {r.scope}</span>
              <span>Last run: {r.lastRun}</span>
            </p>
          </li>
        ))}
        {!rules.length && (
          <li className={styles.none}>No rules yet. Create one to pause poor results or warn you early.</li>
        )}
      </ul>

      <Panel title="Recent activity" description="What your rules did. Undo puts things back as they were.">
        <DataTable caption="Rule activity" columns={columns} rows={activity} emptyMessage="Nothing yet." />
      </Panel>

      {editing && (
        <RuleDrawer
          key={editing.id ?? "new"}
          rule={editing}
          campaigns={campaigns}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}
