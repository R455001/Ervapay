"use client";

import Link from "next/link";
import Panel from "@/components/data/Panel/Panel";
import DataTable from "@/components/data/DataTable/DataTable";
import { transactionColumns } from "@/components/domain/transactions/cells";
import { IconChevronRight } from "@/components/icons";
import styles from "./dashboard.module.css";

// Shared with /transactions — see components/domain/transactions/cells.jsx
const COLUMNS = transactionColumns();

export default function RecentTransactions({ rows, countThisMonth }) {
  return (
    <Panel
      title="Recent transactions"
      eyebrow={`${countThisMonth} this month`}
      actions={
        <Link href="/transactions" className={styles.viewAll}>
          View all
          <IconChevronRight size={16} />
        </Link>
      }
    >
      <DataTable caption="Recent transactions" columns={COLUMNS} rows={rows} />
    </Panel>
  );
}
