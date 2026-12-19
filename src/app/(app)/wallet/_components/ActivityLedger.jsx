"use client";

import { useState } from "react";
import { toast } from "sonner";
import Panel from "@/components/data/Panel/Panel";
import Button from "@/components/ui/Button/Button";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import { StatusBadge } from "@/components/ui/Badge/Badge";
import { IconArrowDownLeft, IconArrowUpRight, IconDownload } from "@/components/icons";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney } from "@/lib/utils/format";
import styles from "./wallet.module.css";

const TABS = [
  { value: "all", label: "All" },
  { value: "inflow", label: "Inflows" },
  { value: "outflow", label: "Outflows" },
];

const KIND = {
  inflow: { icon: IconArrowDownLeft, tone: "success" },
  outflow: { icon: IconArrowUpRight, tone: "danger" },
};

const TYPE_TEXT = { inflow: "Inflow", outflow: "Outflow" };

/** Always ET (same on server and browser, and the time zone ACH cut-offs use). */
const when = (at) =>
  `${new Date(at).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  })} ET`;

export default function ActivityLedger({ entries }) {
  const [tab, setTab] = useState("all");
  const shown = tab === "all" ? entries : entries.filter((e) => e.kind === tab);

  return (
    <Panel title="Wallet activity" eyebrow="Latest money in and out">
      <SegmentedControl label="Filter activity" options={TABS} value={tab} onChange={setTab} variant="pills" />

      <ul className={styles.ledger} aria-live="polite">
        {shown.length === 0 && <li className={styles.ledgerEmpty}>No activity of this type yet.</li>}
        {shown.map((entry) => {
          const { icon: Icon, tone } = KIND[entry.kind];
          return (
            <li key={entry.id} className={styles.ledgerRow}>
              <span className={`${styles.ledgerIcon} ${styles[tone]}`} aria-hidden>
                <Icon size={16} />
              </span>
              <div className={styles.ledgerText}>
                <p className={`bm_truncate ${styles.ledgerTitle}`}>{entry.title}</p>
                <p className={`bm_truncate ${styles.ledgerMeta}`}>
                  {[when(entry.at), entry.detail].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className={styles.ledgerAmount}>
                <p className={`bm_tabular ${entry.amount > 0 ? styles.credit : ""}`}>
                  {formatMoney(entry.amount, { sign: true })}
                </p>
                <StatusBadge status={entry.status} />
              </div>
            </li>
          );
        })}
      </ul>

      <Button
        variant="secondary"
        icon={<IconDownload size={16} />}
        className={styles.fullButton}
        disabled={!entries.length}
        onClick={() => {
          downloadCsv("wallet-activity.csv", entries, [
            { header: "Date", value: (e) => new Date(e.at).toISOString() },
            { header: "Type of movement", value: (e) => e.title },
            { header: "Description", value: (e) => e.detail },
            { header: "Type", value: (e) => TYPE_TEXT[e.kind] },
            { header: "Amount (USD)", value: (e) => e.amount.toFixed(2) },
            { header: "Status", value: (e) => e.status },
          ]);
          toast.success("Wallet activity downloaded", { description: `${entries.length} entries · CSV` });
        }}
      >
        Download activity (CSV)
      </Button>
    </Panel>
  );
}
