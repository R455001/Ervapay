import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import { IconBank, IconLayers, IconMegaphone, IconSend, IconServer } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./cells.module.css";

/**
 * Table cells shared by every transaction table (Home, Transactions, card
 * drawer). One place, so all tables look and behave the same.
 */

const KIND = {
  ads: { icon: IconMegaphone, tone: "brand" },
  software: { icon: IconLayers, tone: "info" },
  hosting: { icon: IconServer, tone: "info" },
  travel: { icon: IconSend, tone: "info" },
  inflow: { icon: IconBank, tone: "success" },
};

export function MerchantCell({ row }) {
  const { icon: Icon, tone } = KIND[row.kind] ?? KIND.software;
  return (
    <div className={styles.merchant}>
      <span className={`${styles.merchantIcon} ${styles[tone]}`} aria-hidden>
        <Icon size={18} />
      </span>
      <span className={styles.stack}>
        <span className={`bm_truncate ${styles.strong}`}>{row.merchant}</span>
        <span className={`bm_truncate ${styles.sub}`}>{row.detail}</span>
      </span>
    </div>
  );
}

export function CardCell({ row, holder }) {
  return (
    <span className={styles.stack}>
      <span className="bm_tabular">{row.card ? `•••• ${row.card}` : (row.rail ?? "Wire")}</span>
      {(holder ?? row.cardTeam) && <span className={`bm_truncate ${styles.sub}`}>{holder ?? row.cardTeam}</span>}
    </span>
  );
}

export function DateCell({ row }) {
  return (
    <span className={styles.stack}>
      <span className={styles.nowrap}>{row.date}</span>
      <span className={`bm_tabular ${styles.sub} ${styles.nowrap}`}>{row.time}</span>
    </span>
  );
}

export function CategoryCell({ row }) {
  return <Badge tone={row.amount > 0 ? "success" : "neutral"}>{row.category}</Badge>;
}

/** Amount, plus the status under it when the Status column is folded away. */
export function AmountCell({ row }) {
  return (
    <span className={styles.amountCell}>
      <span className={`bm_tabular ${styles.amount} ${row.amount > 0 ? styles.credit : ""}`}>
        {formatMoney(row.amount, { sign: true })}
      </span>
      <StatusBadge status={row.status} className={styles.inlineStatus} />
    </span>
  );
}

export function StatusCell({ row }) {
  return <StatusBadge status={row.status} />;
}

/** Column definitions most transaction tables start from. */
export function transactionColumns({ withCard = true, holders } = {}) {
  return [
    { key: "merchant", header: "Merchant", render: (row) => <MerchantCell row={row} /> },
    withCard && {
      key: "card",
      header: "Card",
      render: (row) => <CardCell row={row} holder={holders?.[row.card]} />,
    },
    { key: "date", header: "Date", render: (row) => <DateCell row={row} /> },
    { key: "category", header: "Category", render: (row) => <CategoryCell row={row} /> },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      sortable: true,
      render: (row) => <AmountCell row={row} />,
    },
    // When this column folds, Status shows under the amount instead,
    // so it is left out of the expanded row.
    {
      key: "status",
      header: "Status",
      align: "right",
      fold: false,
      render: (row) => <StatusCell row={row} />,
    },
  ].filter(Boolean);
}
