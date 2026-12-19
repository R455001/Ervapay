import DemoStates from "@/components/dev/DemoStates";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import { IconCard, IconGift, IconLayers, IconWallet } from "@/components/icons";
import StatCard from "@/components/data/StatCard/StatCard";
import { DASHBOARD } from "@/lib/dev/demo-data";
import { formatMoney } from "@/lib/utils/format";
import ActivityFeed from "./_components/ActivityFeed";
import CardsUtilization from "./_components/CardsUtilization";
import CashbackCard from "./_components/CashbackCard";
import PlatformCard from "./_components/PlatformCard";
import RecentTransactions from "./_components/RecentTransactions";
import SpendOverview from "./_components/SpendOverview";
import WelcomeCard from "./_components/WelcomeCard";
import GetStarted from "./_components/GetStarted";
import styles from "./page.module.css";

export const metadata = { title: "Home" };

// Static demo numbers (UI only); the name comes from the Role dropdown.
export default function DashboardPage() {
  const d = DASHBOARD;
  const { kpis } = d;

  return (
    <DemoStates
      empty={<GetStarted />}
      skeleton={<PageSkeleton variant="dashboard" />}
      errorTitle="Your dashboard didn't load"
    >
      <div className={styles.page}>
        <section className={styles.kpis} aria-label="Key numbers">
          <StatCard
            label="Total balance"
            value={formatMoney(kpis.totalBalance.value)}
            icon={IconWallet}
            trend={{ value: kpis.totalBalance.change, label: "vs last month" }}
          />
          <StatCard
            label="Spend this month"
            value={formatMoney(kpis.cardSpend.value)}
            icon={IconCard}
            glow="info"
            trend={{ value: kpis.cardSpend.change, label: "vs last month" }}
          />
          <StatCard
            label="Cashback earned"
            value={formatMoney(kpis.cashbackEarned.value)}
            icon={IconGift}
            glow="success"
            trend={{ value: kpis.cashbackEarned.change, label: "vs last month" }}
          />
          <StatCard
            label="Active cards"
            value={kpis.activeCards.value}
            icon={IconLayers}
            note={`${kpis.activeCards.issuedThisWeek} issued this week`}
          />
        </section>

        <div className={styles.row}>
          <WelcomeCard {...d.welcome} />
          <CashbackCard {...d.cashback} />
          <PlatformCard platforms={d.spendByPlatform} />
        </div>

        <div className={styles.rowSplit}>
          <SpendOverview months={d.spendOverview.months} change={d.spendOverview.change} />
          <CardsUtilization {...d.cardsUtilization} />
        </div>

        <div className={styles.rowWide}>
          <RecentTransactions rows={d.transactions} countThisMonth={d.transactionsThisMonth} />
          <ActivityFeed items={d.activity} />
        </div>
      </div>
    </DemoStates>
  );
}
