import Panel from "@/components/data/Panel/Panel";
import ShareBars from "@/components/data/charts/ShareBars";
import { formatMoney } from "@/lib/utils/format";
import styles from "./dashboard.module.css";

export default function PlatformCard({ platforms }) {
  const total = platforms.reduce((sum, p) => sum + p.amount, 0);
  return (
    <Panel title="Spend by platform" eyebrow="This month">
      <div className={styles.grow}>
        <ShareBars items={platforms} label="Ad spend by platform this month" />
      </div>
      <div className={styles.totalRow}>
        <span>Total ad spend</span>
        <strong className="bm_tabular">{formatMoney(total)}</strong>
      </div>
    </Panel>
  );
}
