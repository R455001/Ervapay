"use client";

import Link from "next/link";
import { useState } from "react";
import Badge from "@/components/ui/Badge/Badge";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import TextInput from "@/components/ui/TextInput/TextInput";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { ClientMark } from "@/components/domain/clients/ClientBits";
import { AD_STATUS } from "@/lib/ads/status";
import { platformById } from "@/lib/ads/platforms";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import styles from "./agency-ads.module.css";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "in_review", label: "In review" },
];

/** Every client's campaigns in one list. Read-only: clients run their own ads (§0.3). */
export default function AgencyCampaigns({ campaigns }) {
  const [client, setClient] = useState("all");
  const [platform, setPlatform] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");

  const clients = [...new Map(campaigns.map((k) => [k.clientId, k.clientName])).entries()];
  const platforms = [...new Set(campaigns.map((k) => k.platform))];
  const q = query.trim().toLowerCase();
  const rows = campaigns
    .filter(
      (k) =>
        (client === "all" || k.clientId === client) &&
        (platform === "all" || k.platform === platform) &&
        (status === "all" || k.status === status) &&
        (!q || k.name.toLowerCase().includes(q)),
    )
    .sort((a, b) => b.spend - a.spend);

  const columns = [
    {
      key: "name",
      header: "Campaign",
      render: (k) => (
        <span className={styles.cell}>
          <PlatformLogo id={k.platform} size={28} label />
          <span className={styles.stack}>
            <strong>{k.name}</strong>
            <span className={styles.muted}>{platformById(k.platform).label}</span>
          </span>
        </span>
      ),
    },
    {
      key: "client",
      header: "Client",
      render: (k) => (
        <span className={styles.cell}>
          <ClientMark client={k.client} size="sm" />
          <Link href={`/clients/${k.clientId}`} className={styles.link}>
            {k.clientName}
          </Link>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (k) => (
        <Badge tone={AD_STATUS[k.status].tone} dot>
          {AD_STATUS[k.status].label}
        </Badge>
      ),
    },
    {
      key: "spend",
      header: "Spend",
      align: "right",
      sortable: true,
      sortValue: (k) => k.spend,
      render: (k) => <span className="bm_tabular">{formatMoney(k.spend)}</span>,
    },
    {
      key: "results",
      header: "Results",
      align: "right",
      sortable: true,
      sortValue: (k) => k.results,
      render: (k) => <span className="bm_tabular">{formatNumber(k.results)}</span>,
    },
    {
      key: "cpa",
      header: "CPA",
      align: "right",
      render: (k) => <span className="bm_tabular">{k.cpa != null ? formatMoney(k.cpa) : "—"}</span>,
    },
    {
      key: "roas",
      header: "ROAS",
      align: "right",
      sortable: true,
      sortValue: (k) => k.roas ?? 0,
      render: (k) => <span className="bm_tabular">{k.roas != null ? `${k.roas.toFixed(2)}×` : "—"}</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Your clients build and run these campaigns. You can see them here but not change them.
      </p>
      <Panel title="All campaigns" description="This month, every client. Drafts stay private to the client.">
        <div className={styles.sections}>
          <div className={styles.toolbar}>
            <SegmentedControl
              variant="pills"
              label="Filter by status"
              options={STATUS_FILTERS}
              value={status}
              onChange={setStatus}
            />
            <div className={styles.filters}>
              <Select
                label="Client"
                value={client}
                onChange={setClient}
                options={[
                  { value: "all", label: "All clients" },
                  ...clients.map(([value, label]) => ({ value, label })),
                ]}
              />
              <Select
                label="Platform"
                value={platform}
                onChange={setPlatform}
                options={[
                  { value: "all", label: "All platforms" },
                  ...platforms.map((p) => ({ value: p, label: platformById(p).label })),
                ]}
              />
              <TextInput
                className={styles.search}
                type="search"
                placeholder="Search campaigns"
                aria-label="Search campaigns"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <DataTable
            caption="Client campaigns"
            columns={columns}
            rows={rows}
            pagination
            emptyMessage={
              campaigns.length
                ? "No campaigns match these filters."
                : "Your clients haven't launched any campaigns yet."
            }
          />
        </div>
      </Panel>
    </div>
  );
}
