"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Menu from "@/components/ui/Menu/Menu";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { ClientMark, ClientStatus, ScoreChip } from "@/components/domain/clients/ClientBits";
import { IconBank, IconCard, IconUsers, IconWallet } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./admin.module.css";

export const AGENCY_STATUS = {
  active: { tone: "success", label: "Active" },
  frozen: { tone: "danger", label: "Frozen" },
  in_review: { tone: "warning", label: "KYB in review" },
};

export function AgencyStatus({ status }) {
  return (
    <Badge tone={AGENCY_STATUS[status].tone} dot>
      {AGENCY_STATUS[status].label}
    </Badge>
  );
}

/** Freeze stops new card spend and transfers; unfreeze turns them back on. Both need a reason. */
export function FreezeDialog({ agency, onDone, onClose }) {
  const [reason, setReason] = useState("");
  const freeze = agency.status !== "frozen";
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={freeze ? `Freeze ${agency.name}?` : `Unfreeze ${agency.name}?`}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button
            variant={freeze ? "danger" : "primary"}
            disabled={!reason.trim()}
            onClick={() => onDone(reason.trim())}
          >
            {freeze ? "Freeze agency" : "Unfreeze agency"}
          </Button>
        </>
      }
    >
      <div className={styles.sections}>
        <Callout tone={freeze ? "warning" : "info"}>
          {freeze
            ? "Their cards and their clients' cards stop working, and no money can move out. Balances stay as they are."
            : "Cards and transfers work again for the agency and its clients."}
        </Callout>
        <Field label="Reason (saved in the audit log)">
          {(a11y) => (
            <TextInput
              placeholder="e.g. Chargebacks under review"
              {...a11y}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}

function useFreeze(setAgencies) {
  const [target, setTarget] = useState(null);
  const dialog = target && (
    <FreezeDialog
      agency={target}
      onClose={() => setTarget(null)}
      onDone={(reason) => {
        const next = target.status === "frozen" ? "active" : "frozen";
        setAgencies((list) => list.map((a) => (a.id === target.id ? { ...a, status: next } : a)));
        toast.success(next === "frozen" ? `${target.name} frozen` : `${target.name} unfrozen`, { description: reason });
        setTarget(null);
      }}
    />
  );
  return [setTarget, dialog];
}

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "in_review", label: "KYB in review" },
  { value: "frozen", label: "Frozen" },
];

/** H3 — every agency on BizzMoney. */
export function AgenciesList({ initialAgencies }) {
  const router = useRouter();
  const [agencies, setAgencies] = useState(initialAgencies);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [askFreeze, freezeDialog] = useFreeze(setAgencies);
  const q = query.trim().toLowerCase();
  const rows = agencies.filter(
    (a) =>
      (filter === "all" || a.status === filter) &&
      (!q || a.name.toLowerCase().includes(q) || a.owner.toLowerCase().includes(q)),
  );

  const columns = [
    {
      key: "name",
      header: "Agency",
      render: (a) => (
        <span className={styles.stack}>
          <Link href={`/admin/agencies/${a.id}`} className={styles.strongLink}>
            {a.name}
          </Link>
          <span className={styles.muted}>{a.owner}</span>
        </span>
      ),
    },
    { key: "plan", header: "Plan", render: (a) => a.plan },
    {
      key: "clients",
      header: "Clients",
      align: "right",
      sortable: true,
      sortValue: (a) => a.clients,
      render: (a) => <span className="bm_tabular">{a.clients}</span>,
    },
    {
      key: "wallet",
      header: "Wallet",
      align: "right",
      sortable: true,
      sortValue: (a) => a.wallet,
      render: (a) => <span className="bm_tabular">{formatMoney(a.wallet)}</span>,
    },
    {
      key: "spend",
      header: "Spend this month",
      align: "right",
      sortable: true,
      sortValue: (a) => a.spend,
      render: (a) => <span className="bm_tabular">{formatMoney(a.spend, { decimals: 0 })}</span>,
    },
    { key: "status", header: "Status", render: (a) => <AgencyStatus status={a.status} /> },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (a) => (
        <Menu
          label={`Actions for ${a.name}`}
          items={[
            { label: "Open agency", onSelect: () => router.push(`/admin/agencies/${a.id}`) },
            {
              label: a.status === "frozen" ? "Unfreeze" : "Freeze",
              tone: a.status === "frozen" ? undefined : "danger",
              disabled: a.status === "in_review",
              onSelect: () => askFreeze(a),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <Panel
        title="Agencies"
        description="Every business on BizzMoney is an agency. Open one for its wallet, clients and credit."
      >
        <div className={styles.sections}>
          <div className={styles.toolbar}>
            <SegmentedControl
              variant="pills"
              label="Filter by status"
              options={FILTERS}
              value={filter}
              onChange={setFilter}
            />
            <TextInput
              className={styles.search}
              type="search"
              placeholder="Search name or owner"
              aria-label="Search agencies"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <DataTable
            caption="Agencies"
            columns={columns}
            rows={rows}
            pagination
            emptyMessage={q ? `No agency matches “${query}”.` : "No agencies here."}
          />
        </div>
      </Panel>
      {freezeDialog}
    </div>
  );
}

/** H3 — one agency: money, clients and controls. */
export function AgencyDetail({ agency: initial, plans, clients }) {
  const [list, setList] = useState([initial]);
  const agency = list[0];
  const [plan, setPlan] = useState(initial.plan);
  const [askFreeze, freezeDialog] = useFreeze(setList);

  const columns = [
    {
      key: "name",
      header: "Client",
      render: (c) => (
        <span className={styles.cell}>
          <ClientMark client={c} size="sm" />
          <strong>{c.name}</strong>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (c) => <ClientStatus status={c.status} /> },
    { key: "score", header: "BizzScore", render: (c) => <ScoreChip score={c.score} /> },
    {
      key: "spend",
      header: "Spend this month",
      align: "right",
      render: (c) => <span className="bm_tabular">{formatMoney(c.spendMonth)}</span>,
    },
    {
      key: "credit",
      header: "Credit used",
      align: "right",
      render: (c) => (
        <span className="bm_tabular">
          {c.credit.limit
            ? `${formatMoney(c.credit.used, { decimals: 0 })} / ${formatMoney(c.credit.limit, { decimals: 0 })}`
            : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <span className={styles.stack}>
          <h2 className={styles.pageTitle}>{agency.name}</h2>
          <span className={styles.row}>
            <AgencyStatus status={agency.status} />
            <span className={styles.muted}>
              Owner {agency.owner} · joined {agency.joined}
            </span>
          </span>
        </span>
        <span className={styles.row}>
          <Select
            label="Plan"
            value={plan}
            onChange={(v) => {
              setPlan(v);
              toast.success(`${agency.name} moved to ${v}`, { description: "Takes effect on the next billing date." });
            }}
            options={plans.map((p) => ({ value: p.id, label: `${p.label} plan` }))}
          />
          {agency.status !== "in_review" && (
            <Button variant={agency.status === "frozen" ? "primary" : "danger"} onClick={() => askFreeze(agency)}>
              {agency.status === "frozen" ? "Unfreeze" : "Freeze agency"}
            </Button>
          )}
        </span>
      </div>

      {agency.status === "in_review" && (
        <Callout tone="warning">
          KYB isn’t approved yet, so this agency can’t add money or invite clients.{" "}
          <Link href="/admin/kyb" className={styles.link}>
            Open the KYB queue
          </Link>
        </Callout>
      )}

      <section className={styles.kpis} aria-label={`${agency.name} totals`}>
        <StatCard label="Wallet available" value={formatMoney(agency.wallet)} icon={IconWallet} />
        <StatCard
          label="Card spend"
          value={formatMoney(agency.spend)}
          icon={IconCard}
          glow="success"
          note="This month"
        />
        <StatCard label="Credit given to clients" value={formatMoney(agency.credit)} icon={IconBank} glow="info" />
        <StatCard label="Clients" value={String(agency.clients)} icon={IconUsers} />
      </section>

      <Panel title="Clients" description="Read-only. The agency manages its own clients.">
        {clients ? (
          <DataTable caption={`${agency.name} clients`} columns={columns} rows={clients} />
        ) : (
          <p className={styles.muted}>
            {agency.clients ? "This agency’s client list comes with the admin APIs." : "No clients yet."}
          </p>
        )}
      </Panel>
      {freezeDialog}
    </div>
  );
}
