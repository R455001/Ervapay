"use client";

import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import Tabs from "@/components/ui/Tabs/Tabs";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconUserPlus } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./admin.module.css";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function SaveRow({ dirty, onDiscard, onSave }) {
  if (!dirty) return null;
  return (
    <div className={styles.drawerFooter}>
      <Button variant="ghost" onClick={onDiscard}>
        Discard
      </Button>
      <Button onClick={onSave}>Save changes</Button>
    </div>
  );
}

function Plans({ initial }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const set = (id, fee) => setDraft((list) => list.map((p) => (p.id === id ? { ...p, fee } : p)));
  return (
    <Panel
      title="Agency plans"
      description="Monthly fee per agency. A new fee applies from each agency's next billing date."
    >
      <div className={styles.sections}>
        <ul className={styles.list}>
          {draft.map((p) => (
            <li key={p.id} className={styles.item}>
              <span className={styles.stack}>
                <strong>{p.label}</strong>
                <span className={styles.muted}>
                  {p.clients ? `Up to ${p.clients} clients` : "Unlimited clients"} ·{" "}
                  {p.seats ? `${p.seats} team seats` : "unlimited seats"}
                </span>
              </span>
              <span className={styles.feeInput}>
                <AmountInput aria-label={`${p.label} monthly fee`} value={p.fee} onChange={(v) => set(p.id, v ?? 0)} />
              </span>
            </li>
          ))}
        </ul>
        <SaveRow
          dirty={!same(draft, saved)}
          onDiscard={() => setDraft(saved)}
          onSave={() => {
            setSaved(draft);
            toast.success("Plans saved", {
              description: draft.map((p) => `${p.label} ${formatMoney(p.fee, { decimals: 0 })}`).join(" · "),
            });
          }}
        />
      </div>
    </Panel>
  );
}

function Cashback({ initial }) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const bad = draft.some((t) => !(t.rate > 0 && t.rate <= 5));
  return (
    <Panel
      title="Cashback tiers"
      description="Rate on an agency's client card spend in a month. Tiers follow that month's spend."
    >
      <div className={styles.sections}>
        <ul className={styles.list}>
          {draft.map((t) => (
            <li key={t.id} className={styles.item}>
              <span className={styles.stack}>
                <strong>{t.label}</strong>
                <span className={styles.muted}>
                  {t.to
                    ? `${formatMoney(t.from, { decimals: 0 })} – ${formatMoney(t.to, { decimals: 0 })} a month`
                    : `${formatMoney(t.from, { decimals: 0 })}+ a month`}
                </span>
              </span>
              <span className={styles.row}>
                <TextInput
                  placeholder="1.5"
                  className={styles.rateInput}
                  inputMode="decimal"
                  aria-label={`${t.label} cashback rate (%)`}
                  aria-invalid={!(t.rate > 0 && t.rate <= 5) || undefined}
                  value={String(t.rate)}
                  onChange={(e) =>
                    setDraft((list) =>
                      list.map((x) =>
                        x.id === t.id ? { ...x, rate: e.target.value === "" ? "" : Number(e.target.value) } : x,
                      ),
                    )
                  }
                />
                <span className={styles.muted}>%</span>
              </span>
            </li>
          ))}
        </ul>
        {bad && <p className={styles.errorText}>Each rate must be more than 0% and at most 5%.</p>}
        <SaveRow
          dirty={!same(draft, saved) && !bad}
          onDiscard={() => setDraft(saved)}
          onSave={() => {
            setSaved(draft);
            toast.success("Cashback tiers saved", { description: "New rates apply from next month." });
          }}
        />
      </div>
    </Panel>
  );
}

function InviteDialog({ roles, team, onInvite, onClose }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("support");
  const clean = email.trim().toLowerCase();
  const error =
    clean && !/^[^@\s]+@bizzmoney\.example$/.test(clean)
      ? "Use a BizzMoney work email"
      : team.some((m) => m.email === clean)
        ? "Already on the team"
        : null;
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title="Invite to the admin team"
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button disabled={!clean || Boolean(error)} onClick={() => onInvite(clean, role)}>
            Send invite
          </Button>
        </>
      }
    >
      <div className={styles.sections}>
        <Field label="Work email" error={error ?? undefined}>
          {(a11y) => (
            <TextInput
              placeholder="teammate@bizzmoney.example"
              {...a11y}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
        <Field label="Role" hint={roles.find((r) => r.value === role)?.text}>
          {(a11y) => (
            <Select
              {...a11y}
              block
              label="Role"
              value={role}
              onChange={setRole}
              options={roles.map((r) => ({ value: r.value, label: r.label }))}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}

function Team({ initial, roles, me }) {
  const [team, setTeam] = useState(initial);
  const [inviting, setInviting] = useState(false);
  const roleLabel = (v) => roles.find((r) => r.value === v)?.label;

  const columns = [
    {
      key: "name",
      header: "Person",
      render: (m) => (
        <span className={styles.stack}>
          <strong>
            {m.name}
            {m.email === me && <span className={styles.muted}> (you)</span>}
          </strong>
          <span className={styles.muted}>{m.email}</span>
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (m) =>
        m.email === me ? (
          <Badge tone="brand">{roleLabel(m.role)}</Badge>
        ) : (
          <Select
            label={`Role for ${m.name}`}
            value={m.role}
            onChange={(role) => {
              setTeam((list) => list.map((x) => (x.id === m.id ? { ...x, role } : x)));
              toast.success(`${m.name} is now ${roleLabel(role)}`);
            }}
            options={roles.map((r) => ({ value: r.value, label: r.label }))}
          />
        ),
    },
    {
      key: "active",
      header: "Last active",
      render: (m) => (m.invited ? <Badge tone="info">Invited</Badge> : m.lastActive),
    },
  ];

  return (
    <Panel
      title="Admin team"
      description="Everyone here can see every agency. Give the smallest role that does the job."
      actions={
        <Button size="sm" icon={<IconUserPlus size={16} />} onClick={() => setInviting(true)}>
          Invite
        </Button>
      }
    >
      <div className={styles.sections}>
        <DataTable caption="Admin team" columns={columns} rows={team} />
        <ul className={styles.list}>
          {roles.map((r) => (
            <li key={r.value} className={styles.item}>
              <strong>{r.label}</strong>
              <span className={styles.muted}>{r.text}</span>
            </li>
          ))}
        </ul>
      </div>
      {inviting && (
        <InviteDialog
          roles={roles}
          team={team}
          onClose={() => setInviting(false)}
          onInvite={(email, role) => {
            const name = email.split("@")[0].replace(/^./, (c) => c.toUpperCase());
            setTeam((list) => [...list, { id: `u${Date.now()}`, name, email, role, invited: true }]);
            setInviting(false);
            toast.success(`Invite sent to ${email}`);
          }}
        />
      )}
    </Panel>
  );
}

/** Admin settings: plans, cashback tiers and the admin team. */
/** `security` is the signed-in staff member's own Password / 2FA / devices panels (from the server). */
export default function AdminSettings({ plans, tiers, team, roles, me, security }) {
  return (
    <div className={styles.page}>
      <Tabs
        label="Admin settings"
        tabs={[
          { value: "plans", label: "Plans", content: <Plans initial={plans} /> },
          { value: "cashback", label: "Cashback", content: <Cashback initial={tiers} /> },
          {
            value: "team",
            label: "Admin team",
            count: team.length,
            content: <Team initial={team} roles={roles} me={me} />,
          },
          ...(security ? [{ value: "security", label: "My security", content: security }] : []),
        ]}
      />
    </div>
  );
}
