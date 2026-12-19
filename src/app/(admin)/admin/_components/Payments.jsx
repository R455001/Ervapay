"use client";

import { useState } from "react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { formatMoney } from "@/lib/utils/format";
import styles from "./admin.module.css";

const STATUS = {
  completed: { tone: "success", label: "Completed" },
  processing: { tone: "info", label: "Processing" },
  failed: { tone: "danger", label: "Failed" },
};
const KIND = { topup: "Top-up", withdrawal: "Withdrawal", allocation: "To a client" };

/** Money moving in and out of agency wallets, with retry for failed top-ups. */
export default function Payments({ initialPayments }) {
  const [payments, setPayments] = useState(initialPayments);
  const [status, setStatus] = useState("all");
  const [kind, setKind] = useState("all");
  const failed = payments.filter((p) => p.status === "failed").length;
  const rows = payments.filter((p) => (status === "all" || p.status === status) && (kind === "all" || p.kind === kind));

  const filters = [
    { value: "all", label: "All" },
    { value: "failed", label: `Failed ${failed}` },
    { value: "processing", label: "Processing" },
    { value: "completed", label: "Completed" },
  ];

  function retry(p) {
    setPayments((list) =>
      list.map((x) =>
        x.id === p.id
          ? { ...x, status: "processing", detail: "Retried · expected in 1–3 business days", reason: undefined }
          : x,
      ),
    );
    toast.success(`${formatMoney(p.amount)} top-up retried`, {
      description: `${p.agency} gets an email when it lands.`,
    });
  }

  const columns = [
    { key: "when", header: "When", render: (p) => <span className="bm_tabular">{p.when}</span> },
    {
      key: "agency",
      header: "Agency",
      render: (p) => (
        <span className={styles.stack}>
          <strong>{p.agency}</strong>
          <span className={styles.muted}>
            {KIND[p.kind]} · {p.method}
          </span>
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      sortable: true,
      sortValue: (p) => p.amount,
      render: (p) => <span className="bm_tabular">{formatMoney(p.amount)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <span className={styles.stack}>
          <Badge tone={STATUS[p.status].tone} dot>
            {STATUS[p.status].label}
          </Badge>
          {(p.reason || p.detail) && <span className={styles.muted}>{p.reason ?? p.detail}</span>}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (p) =>
        p.status === "failed" && p.kind === "topup" ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => retry(p)}
            aria-label={`Retry ${formatMoney(p.amount)} top-up for ${p.agency}`}
          >
            Retry
          </Button>
        ) : null,
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Top-ups, withdrawals and transfers to clients. Retry asks the agency&apos;s bank again; it doesn&apos;t move
        money by itself.
      </p>
      <Panel title="Payments">
        <div className={styles.sections}>
          <div className={styles.toolbar}>
            <SegmentedControl
              variant="pills"
              label="Filter by status"
              options={filters}
              value={status}
              onChange={setStatus}
            />
            <Select
              label="Type"
              value={kind}
              onChange={setKind}
              options={[
                { value: "all", label: "All types" },
                { value: "topup", label: "Top-ups" },
                { value: "withdrawal", label: "Withdrawals" },
                { value: "allocation", label: "To clients" },
              ]}
            />
          </div>
          <DataTable
            caption="Payments"
            columns={columns}
            rows={rows}
            pagination
            emptyMessage="No payments match these filters."
          />
        </div>
      </Panel>
    </div>
  );
}
