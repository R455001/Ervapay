"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import Menu from "@/components/ui/Menu/Menu";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import SummaryList from "@/components/data/SummaryList/SummaryList";
import { IconBank, IconCard } from "@/components/icons";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney } from "@/lib/utils/format";
import styles from "./client-pages.module.css";

const STATUS = {
  open: <Badge tone="neutral">In progress</Badge>,
  due: (
    <Badge tone="warning" dot>
      Due
    </Badge>
  ),
  processing: (
    <Badge tone="info" dot>
      Processing
    </Badge>
  ),
  paid: <StatusBadge status="completed" />,
};

function PayDialog({ statement, agencyName, onPaid, onClose }) {
  const [method, setMethod] = useState("ach");
  const [busy, setBusy] = useState(false);
  const fee = method === "card" ? Math.round(statement.total * 3) / 100 : 0;

  async function pay() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600)); // BE-4: ACH debit / card payment to the agency
    onPaid(statement, method);
  }

  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={`Pay ${statement.month} statement`}
      description={`Paid to ${agencyName}. Due ${statement.due}.`}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button onClick={pay} loading={busy}>
            Pay {formatMoney(statement.total + fee)}
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        <ChoiceCards
          label="Payment method"
          value={method}
          onChange={setMethod}
          options={[
            {
              value: "ach",
              label: "Bank transfer (ACH)",
              detail: "Northwind Operating •••• 3301 · 1–3 business days · Free",
              icon: IconBank,
            },
            { value: "card", label: "Card", detail: "Arrives today · 3% card fee", icon: IconCard },
          ]}
        />
        <SummaryList
          label="Payment summary"
          rows={[
            { label: "Statement total", value: formatMoney(statement.total) },
            { label: "Card fee", value: formatMoney(fee) },
            { label: "You pay", value: formatMoney(statement.total + fee), total: true },
          ]}
        />
      </div>
    </Modal>
  );
}

/** Monthly statements from the agency: ad spend they paid for you + their fee. */
export default function ClientBilling({ initialStatements, feePercent, agencyName }) {
  const [statements, setStatements] = useState(initialStatements);
  const [paying, setPaying] = useState(null);
  const current = statements.find((s) => s.status === "open");
  const due = statements.filter((s) => s.status === "due");

  function download(s) {
    downloadCsv(
      `statement-${s.month.toLowerCase()}.csv`,
      [s],
      [
        { header: "Period", value: (x) => x.period },
        { header: "Ad spend", value: (x) => x.spend.toFixed(2) },
        { header: `Agency fee (${feePercent}%)`, value: (x) => x.fee.toFixed(2) },
        { header: "Of which on credit", value: (x) => x.credit.toFixed(2) },
        { header: "Total", value: (x) => x.total.toFixed(2) },
      ],
    );
  }

  const columns = [
    {
      key: "month",
      header: "Statement",
      render: (s) => (
        <span className={styles.stack}>
          <strong>{s.month}</strong>
          <span className={styles.sub}>{s.period}</span>
        </span>
      ),
    },
    {
      key: "spend",
      header: "Ad spend",
      align: "right",
      render: (s) => <span className="bm_tabular">{formatMoney(s.spend)}</span>,
    },
    {
      key: "fee",
      header: "Agency fee",
      align: "right",
      render: (s) => <span className="bm_tabular">{formatMoney(s.fee)}</span>,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (s) => <strong className="bm_tabular">{formatMoney(s.total)}</strong>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <span className={styles.statusCell}>
          {STATUS[s.status]}
          <span className={styles.sub}>
            {s.status === "paid"
              ? `Paid ${s.paidOn}`
              : s.status === "processing"
                ? "Bank transfer on the way"
                : `Due ${s.due}`}
          </span>
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="bm_sr_only">Actions</span>,
      align: "right",
      render: (s) => (
        <span className={styles.rowActions}>
          {s.status === "due" && (
            <Button size="sm" onClick={() => setPaying(s)}>
              Pay
            </Button>
          )}
          <Menu
            label={`Actions for ${s.month} statement`}
            items={[{ label: "Download CSV", onSelect: () => download(s) }]}
          />
        </span>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Each month {agencyName} sends a statement for the ad spend they paid for you, plus their {feePercent}% fee.
      </p>

      <div className={styles.billingTop}>
        {current && (
          <Panel title="This month so far" description={`${current.period} · statement on Dec 1`}>
            <SummaryList
              label="This month"
              rows={[
                { label: "Ad spend", value: formatMoney(current.spend) },
                { label: `Agency fee (${feePercent}%)`, value: formatMoney(current.fee) },
                { label: "Of which on credit", value: formatMoney(current.credit) },
                { label: "Estimated total", value: formatMoney(current.total), total: true },
              ]}
            />
          </Panel>
        )}
        <Panel title="To pay" description={due.length ? `${due.length} statement due` : "You're all paid up"}>
          {due.length ? (
            due.map((s) => (
              <div key={s.id} className={styles.dueRow}>
                <span className={styles.stack}>
                  <strong className={`bm_tabular ${styles.dueAmount}`}>{formatMoney(s.total)}</strong>
                  <span className={styles.sub}>
                    {s.month} · due {s.due}
                  </span>
                </span>
                <Button onClick={() => setPaying(s)}>Pay now</Button>
              </div>
            ))
          ) : (
            <p className={styles.sub}>Nothing to pay right now.</p>
          )}
        </Panel>
      </div>

      <Panel title="Statements">
        <DataTable
          caption="Statements"
          columns={columns}
          rows={statements}
          emptyMessage="Your first statement arrives at the end of the month."
        />
      </Panel>

      {paying && (
        <PayDialog
          statement={paying}
          agencyName={agencyName}
          onClose={() => setPaying(null)}
          onPaid={(s, method) => {
            setStatements((list) =>
              list.map((x) =>
                x.id === s.id ? { ...x, status: method === "ach" ? "processing" : "paid", paidOn: "Today" } : x,
              ),
            );
            setPaying(null);
            toast.success(method === "ach" ? "Payment started" : "Paid", {
              description:
                method === "ach" ? "The bank transfer takes 1–3 business days." : `${agencyName} has been paid.`,
            });
          }}
        />
      )}
    </div>
  );
}
