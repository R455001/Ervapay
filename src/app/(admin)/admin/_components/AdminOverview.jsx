"use client";

import Link from "next/link";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import AreaTrendChart from "@/components/data/charts/AreaTrendChart";
import { IconBank, IconCard, IconStore, IconWallet } from "@/components/icons";
import { useCssVars } from "@/lib/hooks/useCssVars";
import { formatMoney, formatNumber } from "@/lib/utils/format";
import styles from "./admin.module.css";

const KIND = {
  kyb: { tone: "warning", label: "KYB" },
  payment: { tone: "danger", label: "Payment failed" },
  credit: { tone: "danger", label: "Late repayment" },
  webhook: { tone: "danger", label: "Integration" },
};

/** H1 — platform overview for the BizzMoney team. */
export default function AdminOverview({ agencies, daily, needsAction, activity }) {
  const [spendColor, grid, surface] = useCssVars(
    ["--chart-1", "--chart-grid", "--surface"],
    ["#0075ff", "rgba(255,255,255,0.06)", "#0b1437"],
  );
  const live = agencies.filter((a) => a.status !== "in_review");
  const sum = (key) => agencies.reduce((s, a) => s + a[key], 0);
  const spend30 = daily.reduce((s, d) => s + d.spend, 0);
  const inReview = agencies.length - live.length;
  const top = [...live].sort((a, b) => b.spend - a.spend).slice(0, 5);

  const columns = [
    {
      key: "name",
      header: "Agency",
      render: (a) => (
        <Link href={`/admin/agencies/${a.id}`} className={styles.strongLink}>
          {a.name}
        </Link>
      ),
    },
    {
      key: "clients",
      header: "Clients",
      align: "right",
      render: (a) => <span className="bm_tabular">{a.clients}</span>,
    },
    {
      key: "spend",
      header: "Card spend",
      align: "right",
      render: (a) => <span className="bm_tabular">{formatMoney(a.spend, { decimals: 0 })}</span>,
    },
    {
      key: "credit",
      header: "Credit given",
      align: "right",
      render: (a) => <span className="bm_tabular">{formatMoney(a.credit, { decimals: 0 })}</span>,
    },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.kpis} aria-label="Platform totals">
        <StatCard
          label="Agencies"
          value={formatNumber(live.length)}
          icon={IconStore}
          note={`${inReview} in KYB review · ${formatNumber(sum("clients"))} clients`}
        />
        <StatCard label="Money in agency wallets" value={formatMoney(sum("wallet"))} icon={IconWallet} glow="info" />
        <StatCard label="Card spend" value={formatMoney(spend30)} icon={IconCard} glow="success" note="Last 30 days" />
        <StatCard
          label="Client credit given"
          value={formatMoney(sum("credit"))}
          icon={IconBank}
          note="From agency wallets"
        />
      </section>

      <div className={styles.split}>
        <div className={styles.column}>
          <Panel title="Card spend per day" eyebrow="All agencies · last 30 days">
            <AreaTrendChart
              data={daily}
              xKey="day"
              series={[{ key: "spend", label: "Card spend", color: spendColor }]}
              peak
              height={260}
              gridColor={grid}
              surfaceColor={surface}
              label="Card spend per day across all agencies over the last 30 days"
            />
          </Panel>
          <Panel
            title="Top agencies by spend"
            description="This month, active agencies only."
            actions={
              <Link href="/admin/agencies" className={styles.link}>
                All agencies
              </Link>
            }
          >
            <DataTable caption="Top agencies by card spend" columns={columns} rows={top} />
          </Panel>
        </div>
        <div className={styles.column}>
          <Panel
            title="Needs action"
            meta={<Badge tone={needsAction.length ? "warning" : "success"}>{needsAction.length}</Badge>}
          >
            {needsAction.length ? (
              <ul className={styles.cards}>
                {needsAction.map((n) => (
                  <li key={n.id} className={styles.card}>
                    <span className={styles.cardHead}>
                      <strong>{n.title}</strong>
                      <Badge tone={KIND[n.kind].tone} dot>
                        {KIND[n.kind].label}
                      </Badge>
                    </span>
                    <span className={styles.muted}>{n.text}</span>
                    <Button href={n.href} size="sm" variant={n.kind === "kyb" ? "primary" : "secondary"}>
                      {n.action}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>Nothing needs you right now.</p>
            )}
          </Panel>
          <Panel title="Recent activity">
            <ol className={styles.timeline}>
              {activity.map((e) => (
                <li key={e.id} className={styles.event}>
                  <span>{e.text}</span>
                  <span className={styles.muted}>{e.when}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
