import Button from "@/components/ui/Button/Button";
import AddFundsDialog from "@/components/domain/funding/AddFundsDialog";
import WithdrawDialog from "@/components/domain/funding/WithdrawDialog";
import MiniStat from "@/components/data/MiniStat/MiniStat";
import {
  IconArrowUpRight,
  IconBank,
  IconClock,
  IconLock,
  IconPlus,
  IconTransactions,
  IconTrendDown,
  IconTrendUp,
} from "@/components/icons";
import { formatMoney, formatPercent } from "@/lib/utils/format";
import styles from "./wallet.module.css";

export default function BalanceHero({ balance, pendingInflow, reservedForCards, netAssets }) {
  return (
    <section className={`bm_glass ${styles.hero}`} aria-labelledby="balance-label">
      <div className={styles.heroGlow} aria-hidden />

      <div className={styles.heroTop}>
        <div>
          <div className={styles.heroLabelRow}>
            <span className={styles.liveDot} aria-hidden />
            <h1 id="balance-label" className={styles.heroLabel}>
              Available balance
            </h1>
            <span className={styles.chip}>Live · USD</span>
          </div>
          <div className={styles.heroValueRow}>
            <p className={`bm_tabular ${styles.heroValue}`}>{formatMoney(balance.available)}</p>
            {/* Only a real change gets a trend (and the up / down icon matches it). */}
            {Boolean(balance.changeThisWeek) && (
              <p className={`bm_tabular ${styles.heroChange}`} data-down={balance.changeThisWeek < 0 || undefined}>
                {balance.changeThisWeek > 0 ? <IconTrendUp size={14} /> : <IconTrendDown size={14} />}
                {formatPercent(balance.changeThisWeek, { sign: true })} this week
              </p>
            )}
          </div>
        </div>

        <div className={styles.heroActions}>
          <AddFundsDialog trigger={<Button icon={<IconPlus size={18} />}>Add funds</Button>} />
          <WithdrawDialog
            trigger={
              <Button variant="secondary" icon={<IconArrowUpRight size={18} />}>
                Withdraw
              </Button>
            }
          />
          <Button href="/wallet/funding" variant="ghost" icon={<IconTransactions size={18} />}>
            Transfer
          </Button>
        </div>
      </div>

      <div className={styles.heroStats}>
        <MiniStat
          size="lg"
          icon={IconClock}
          tone="brand"
          label="Pending inflow"
          value={formatMoney(pendingInflow.amount)}
          helper={pendingInflow.note}
        />
        <MiniStat
          size="lg"
          icon={IconLock}
          tone="info"
          label="Reserved for cards"
          value={formatMoney(reservedForCards.amount)}
          helper={reservedForCards.note}
        />
        <MiniStat
          size="lg"
          icon={IconBank}
          tone="success"
          label="Total net assets"
          value={formatMoney(netAssets.amount)}
          helper={
            netAssets.change == null
              ? netAssets.amount
                ? "Added this quarter"
                : "Nothing added yet"
              : netAssets.change
                ? `${formatPercent(netAssets.change, { sign: true })} this quarter`
                : "No change this quarter"
          }
          helperTone="success"
        />
      </div>
    </section>
  );
}
