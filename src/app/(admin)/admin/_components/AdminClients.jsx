"use client";

import Link from "next/link";
import { useState } from "react";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import TextInput from "@/components/ui/TextInput/TextInput";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { ClientMark, ClientStatus, ScoreChip } from "@/components/domain/clients/ClientBits";
import { formatMoney } from "@/lib/utils/format";
import styles from "./admin.module.css";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "invited", label: "Invited" },
  { value: "paused", label: "Paused" },
];

/** Every client on BizzMoney, across agencies. Read-only: agencies manage their clients. */
export default function AdminClients({ clients }) {
  const [status, setStatus] = useState("all");
  const [agency, setAgency] = useState("all");
  const [query, setQuery] = useState("");
  const agencies = [...new Map(clients.map((c) => [c.agencyId, c.agency])).entries()];
  const q = query.trim().toLowerCase();
  const rows = clients
    .filter(
      (c) =>
        (status === "all" || c.status === status) &&
        (agency === "all" || c.agencyId === agency) &&
        (!q || c.name.toLowerCase().includes(q) || c.email.includes(q)),
    )
    .sort((a, b) => b.spend - a.spend);

  const columns = [
    {
      key: "name",
      header: "Client",
      render: (c) => (
        <span className={styles.cell}>
          <ClientMark client={c} size="sm" />
          <span className={styles.stack}>
            <strong>{c.name}</strong>
            <span className={styles.muted}>{c.email}</span>
          </span>
        </span>
      ),
    },
    {
      key: "agency",
      header: "Agency",
      render: (c) => (
        <Link href={`/admin/agencies/${c.agencyId}`} className={styles.strongLink}>
          {c.agency}
        </Link>
      ),
    },
    { key: "status", header: "Status", render: (c) => <ClientStatus status={c.status} /> },
    { key: "score", header: "BizzScore", render: (c) => <ScoreChip score={c.score} /> },
    {
      key: "spend",
      header: "Spend this month",
      align: "right",
      sortable: true,
      sortValue: (c) => c.spend,
      render: (c) => <span className="bm_tabular">{formatMoney(c.spend)}</span>,
    },
    {
      key: "credit",
      header: "Credit used",
      align: "right",
      render: (c) => (
        <span className="bm_tabular">
          {c.creditLimit
            ? `${formatMoney(c.creditUsed, { decimals: 0 })} / ${formatMoney(c.creditLimit, { decimals: 0 })}`
            : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Clients belong to their agency. Search here to find who owns a client; changes happen in the agency.
      </p>
      <Panel title="Clients">
        <div className={styles.sections}>
          <div className={styles.toolbar}>
            <SegmentedControl
              variant="pills"
              label="Filter by status"
              options={FILTERS}
              value={status}
              onChange={setStatus}
            />
            <div className={styles.filters}>
              <Select
                label="Agency"
                value={agency}
                onChange={setAgency}
                options={[
                  { value: "all", label: "All agencies" },
                  ...agencies.map(([value, label]) => ({ value, label })),
                ]}
              />
              <TextInput
                className={styles.search}
                type="search"
                placeholder="Search name or email"
                aria-label="Search clients"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <DataTable
            caption="All clients"
            columns={columns}
            rows={rows}
            pagination
            emptyMessage={q ? `No client matches “${query}”.` : "No clients here."}
          />
        </div>
      </Panel>
    </div>
  );
}
