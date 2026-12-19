"use client";

import { useSearchParams } from "next/navigation";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import StatCard from "@/components/data/StatCard/StatCard";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import DataTable from "@/components/data/DataTable/DataTable";
import Button from "@/components/ui/Button/Button";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import { transactionColumns } from "@/components/domain/transactions/cells";
import ReceiptDialog from "@/components/domain/transactions/ReceiptDialog";
import {
  IconBank,
  IconClock,
  IconDownload,
  IconPlus,
  IconReceipt,
  IconSearch,
  IconTransactions,
  IconUpload,
  IconWallet,
} from "@/components/icons";
import { downloadCsv } from "@/lib/utils/csv";
import { formatMoney } from "@/lib/utils/format";
import styles from "./transactions.module.css";

const RANGES = [
  { value: "0", label: "Today" },
  { value: "7", label: "7D" },
  { value: "30", label: "30D" },
  { value: "90", label: "90D" },
  { value: "365", label: "YTD" },
];

const STATUSES = [
  { value: "all", label: "All statuses" },
  { value: "cleared", label: "Cleared" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

function ReceiptCell({ row, file, onOpen }) {
  const state = file ? "attached" : row.receipt;
  if (state === "attached")
    return (
      <button
        type="button"
        className={styles.receiptButton}
        aria-label={`View receipt for ${row.merchant}`}
        onClick={() => onOpen(row, "view")}
      >
        <IconReceipt size={16} />
      </button>
    );
  if (state === "missing")
    return (
      <button
        type="button"
        className={styles.uploadButton}
        aria-label={`Upload receipt for ${row.merchant}`}
        onClick={() => onOpen(row, "upload")}
      >
        <IconUpload size={14} />
        Upload
      </button>
    );
  return <span className="bm_text_muted">—</span>;
}

/** Starts with ?q= as the search (search results link here). Keyed so a new link resets. */
export default function TransactionsRoute(props) {
  const q = useSearchParams().get("q") ?? "";
  return <TransactionsView key={q} {...props} initialQuery={q} />;
}

function TransactionsView({ rows, kpis, cards, team, initialQuery = "" }) {
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [card, setCard] = useState("all");
  const [category, setCategory] = useState("all");
  const [range, setRange] = useState("30");
  // Receipts added in this session: { [transactionId]: { name, size } }. BE: S3 + the ledger row.
  const [receipts, setReceipts] = useState({});
  const [receiptFor, setReceiptFor] = useState(null); // { row, mode: "view" | "upload" }

  const holders = useMemo(() => {
    const people = Object.fromEntries(team.map((p) => [p.id, p]));
    return Object.fromEntries(cards.map((c) => [c.last4, people[c.holderId]]));
  }, [cards, team]);

  const categories = [...new Set(rows.map((r) => r.category))].sort();

  const filtered = rows.filter((r) => {
    if (r.daysAgo > Number(range)) return false;
    if (status !== "all" && r.status !== status) return false;
    if (card !== "all" && r.card !== card) return false;
    if (category !== "all" && r.category !== category) return false;
    if (query) {
      const hay =
        `${r.merchant} ${r.detail} ${r.id} ${r.card ?? ""} ${holders[r.card]?.name ?? ""} ${r.memo}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  const filtersOn = query || status !== "all" || card !== "all" || category !== "all";
  const setFilter = (setter) => (value) => setter(value);
  // A new key per filter set resets the table to page 1 with rows collapsed.
  const tableKey = [query, status, card, category, range].join("|");

  const columns = useMemo(() => {
    const base = transactionColumns({
      withCard: true,
      holders: Object.fromEntries(Object.entries(holders).map(([k, v]) => [k, v?.name])),
    });
    const date = base.find((c) => c.key === "date");
    return [
      { ...date, sortable: true, sortValue: (r) => -r.daysAgo },
      ...base.filter((c) => c.key !== "date"),
      {
        key: "receipt",
        header: "Receipt",
        align: "right",
        render: (r) => (
          <ReceiptCell row={r} file={receipts[r.id]} onOpen={(row, mode) => setReceiptFor({ row, mode })} />
        ),
      },
    ];
  }, [holders, receipts]);

  function exportCsv() {
    downloadCsv(`bizzmoney-transactions-${RANGES.find((r) => r.value === range).label}.csv`, filtered, [
      { header: "Transaction ID", value: (r) => r.id },
      { header: "Date", value: (r) => `${r.date} ${r.time}` },
      { header: "Merchant", value: (r) => r.merchant },
      { header: "Description", value: (r) => r.detail },
      { header: "Card", value: (r) => (r.card ? `**** ${r.card}` : r.rail) },
      { header: "Cardholder", value: (r) => holders[r.card]?.name ?? "" },
      { header: "Category", value: (r) => r.category },
      { header: "Amount (USD)", value: (r) => r.amount.toFixed(2) },
      { header: "Status", value: (r) => r.status },
      { header: "Memo", value: (r) => r.memo },
    ]);
    toast.success(`${filtered.length} transactions exported`);
  }

  // Brand-new account: no history yet.
  if (rows.length === 0)
    return (
      <EmptyState
        icon={IconTransactions}
        title="No transactions yet"
        description="Card payments, deposits, withdrawals and refunds show up here as they happen."
      >
        <Button href="/wallet/funding" icon={<IconPlus size={18} />}>
          Add funds
        </Button>
        <Button href="/cards" variant="secondary">
          Issue a card
        </Button>
      </EmptyState>
    );

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <p className={styles.headText}>All card payments, deposits, withdrawals and refunds.</p>
        <Button variant="secondary" icon={<IconDownload size={16} />} onClick={exportCsv} disabled={!filtered.length}>
          Export CSV
        </Button>
      </div>

      <section className={styles.kpis} aria-label="Totals this month">
        <StatCard
          label="Total spent"
          value={formatMoney(kpis.spent.value)}
          icon={IconTransactions}
          trend={{ value: kpis.spent.change, label: "vs last month", invert: true }}
        />
        <StatCard
          label="Total deposits"
          value={formatMoney(kpis.deposits.value)}
          icon={IconBank}
          glow="success"
          trend={{ value: kpis.deposits.change, label: "vs last month" }}
        />
        <StatCard
          label="Refunds"
          value={formatMoney(kpis.refunds.value)}
          icon={IconWallet}
          glow="info"
          note={`${kpis.refunds.count} refunds`}
        />
        <StatCard
          label="Pending"
          value={formatMoney(kpis.pending.value)}
          icon={IconClock}
          note={`${kpis.pending.count} clearing`}
        />
      </section>

      <div className={`bm_glass ${styles.filters}`}>
        <div className={styles.filterRow}>
          <label className={styles.search}>
            <IconSearch size={18} className={styles.searchIcon} />
            <span className="bm_sr_only">Search transactions</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setFilter(setQuery)(e.target.value)}
              placeholder="Search merchant, transaction ID, cardholder…"
              className={styles.searchInput}
            />
          </label>
          <Select label="Status" value={status} onChange={setFilter(setStatus)} options={STATUSES} />
          <Select
            label="Card"
            value={card}
            onChange={setFilter(setCard)}
            options={[
              { value: "all", label: "All cards" },
              ...cards.map((c) => ({ value: c.last4, label: `•••• ${c.last4} · ${c.nickname}` })),
            ]}
          />
          <Select
            label="Category"
            value={category}
            onChange={setFilter(setCategory)}
            options={[{ value: "all", label: "All categories" }, ...categories.map((c) => ({ value: c, label: c }))]}
          />
        </div>
        <div className={styles.filterRow}>
          <span className={styles.rangeLabel} id="range-label">
            Date
          </span>
          <SegmentedControl
            label="Date range"
            options={RANGES}
            value={range}
            onChange={setFilter(setRange)}
            variant="pills"
          />
          {filtersOn && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                setQuery("");
                setStatus("all");
                setCard("all");
                setCategory("all");
              }}
            >
              Clear filters
            </button>
          )}
          <span className={`bm_tabular ${styles.count}`} aria-live="polite">
            {filtered.length} transactions
          </span>
        </div>
      </div>

      <div className={`bm_glass ${styles.tablePanel}`}>
        <DataTable
          key={tableKey}
          caption="Transactions"
          columns={columns}
          rows={filtered}
          emptyMessage="No transactions match these filters."
          pagination
          pageSizeOptions={[8, 20, 50]}
          details={(r) => [
            {
              label: "Transaction ID",
              value: (
                <span className={styles.idValue}>
                  <span className="bm_tabular">{r.id.toUpperCase()}</span>
                  <CopyButton value={r.id.toUpperCase()} label="Transaction ID" />
                </span>
              ),
            },
            ...(r.card ? [{ label: "Cardholder", value: holders[r.card]?.name ?? "—" }] : []),
            { label: "Merchant category", value: r.mcc },
            { label: "Settlement rail", value: r.rail },
            ...(r.auth !== "—" ? [{ label: "Auth code", value: <span className="bm_tabular">{r.auth}</span> }] : []),
            ...(r.memo ? [{ label: "Memo", value: r.memo }] : []),
          ]}
        />
      </div>
      {receiptFor && (
        <ReceiptDialog
          key={receiptFor.row.id + receiptFor.mode}
          row={receiptFor.row}
          mode={receiptFor.mode}
          file={receipts[receiptFor.row.id]}
          onClose={() => setReceiptFor(null)}
          onReplace={() => setReceiptFor({ row: receiptFor.row, mode: "upload" })}
          onSaved={(file) => {
            setReceipts((r) => ({ ...r, [receiptFor.row.id]: file }));
            setReceiptFor(null);
            toast.success("Receipt added", { description: `${file.name} · ${receiptFor.row.merchant}` });
          }}
        />
      )}
    </div>
  );
}
