import Panel from "@/components/data/Panel/Panel";
import MiniStat from "@/components/data/MiniStat/MiniStat";
import WeekBars from "@/components/data/charts/WeekBars";
import Badge from "@/components/ui/Badge/Badge";
import { formatMoney } from "@/lib/utils/format";
import styles from "./dashboard.module.css";

export default function CardsUtilization({ week, days, stats }) {
  return (
    <Panel title="Cards utilization" eyebrow="Daily card spend" actions={<Badge>Week {week}</Badge>}>
      <WeekBars days={days} label={`Card spend per day, week ${week}`} />
      <div className={styles.statGrid}>
        <MiniStat label="Active cards" value={stats.active} />
        <MiniStat label="Frozen" value={stats.frozen} valueTone="muted" />
        <MiniStat label="Daily burn" value={formatMoney(stats.dailyBurn, { decimals: 0 })} />
        <MiniStat label="Approval rate" value={`${stats.successRate}%`} valueTone="success" />
      </div>
    </Panel>
  );
}
