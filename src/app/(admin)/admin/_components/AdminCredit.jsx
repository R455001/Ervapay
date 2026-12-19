"use client";

import Link from "next/link";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconBank, IconCard, IconClock, IconStore } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./admin.module.css";

/** Credit that agencies give their clients, platform-wide. */
export default function AdminCredit({ agencies, late }) {
  const t = agencies.reduce(
    (a, r) => ({ given: a.given + r.given, used: a.used + r.used, overdue: a.overdue + r.overdue }),
    { given: 0, used: 0, overdue: 0 },
  );

  const columns = [
    {
      key: "name",
      header: "Agency",
      render: (r) => (
        <Link href={`/admin/agencies/${r.id}`} className={styles.strongLink}>
          {r.name}
        </Link>
      ),
    },
    {
      key: "given",
      header: "Credit given",
      align: "right",
      sortable: true,
      sortValue: (r) => r.given,
      render: (r) => <span className="bm_tabular">{formatMoney(r.given, { decimals: 0 })}</span>,
    },
    {
      key: "used",
      header: "In use",
      align: "right",
      sortable: true,
      sortValue: (r) => r.used / r.given,
      render: (r) => (
        <span className={styles.stackEnd}>
          <span className="bm_tabular">{formatMoney(r.used, { decimals: 0 })}</span>
          <span className={`bm_tabular ${styles.muted}`}>{Math.round((r.used / r.given) * 100)}% of given</span>
        </span>
      ),
    },
    {
      key: "overdue",
      header: "Overdue",
      align: "right",
      render: (r) =>
        r.overdue ? (
          <Badge tone="danger">{formatMoney(r.overdue, { decimals: 0 })}</Badge>
        ) : (
          <span className="bm_text_muted">—</span>
        ),
    },
    {
      key: "wallet",
      header: "Agency wallet",
      align: "right",
      render: (r) => <span className="bm_tabular">{formatMoney(r.wallet)}</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <Callout>
        Agencies lend to their own clients from their own wallets. Clients repay into the agency&apos;s wallet.
      </Callout>
      <section className={styles.kpis} aria-label="Client credit, all agencies">
        <StatCard label="Credit given" value={formatMoney(t.given, { decimals: 0 })} icon={IconBank} />
        <StatCard
          label="In use"
          value={formatMoney(t.used, { decimals: 0 })}
          icon={IconCard}
          glow="info"
          note={`${Math.round((t.used / t.given) * 100)}% of given`}
        />
        <StatCard
          label="Overdue"
          value={formatMoney(t.overdue, { decimals: 0 })}
          icon={IconClock}
          note={`${late.length} late repayments`}
        />
        <StatCard label="Agencies lending" value={String(agencies.length)} icon={IconStore} glow="success" />
      </section>

      <div className={styles.split}>
        <Panel title="By agency" description="Sorted by credit given.">
          <DataTable
            caption="Credit by agency"
            columns={columns}
            rows={[...agencies].sort((a, b) => b.given - a.given)}
            emptyMessage="No agency has given credit yet."
          />
        </Panel>
        <Panel title="Late repayments" meta={<Badge tone={late.length ? "danger" : "success"}>{late.length}</Badge>}>
          {late.length ? (
            <ul className={styles.cards}>
              {late.map((l) => (
                <li key={l.id} className={styles.card}>
                  <span className={styles.cardHead}>
                    <strong>{l.client}</strong>
                    <Badge tone="danger" dot>
                      {l.days} days late
                    </Badge>
                  </span>
                  <span className={styles.muted}>
                    <span className="bm_tabular">{formatMoney(l.amount)}</span> due {l.due} · lent by {l.agency}
                  </span>
                  <span className={styles.row}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        toast.success(`${l.agency} reminded`, { description: `About ${l.client}'s late repayment.` })
                      }
                    >
                      Remind agency
                    </Button>
                    <Link href={`/admin/agencies/${l.agencyId}`} className={styles.link}>
                      Open agency
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>Every repayment is on time.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
