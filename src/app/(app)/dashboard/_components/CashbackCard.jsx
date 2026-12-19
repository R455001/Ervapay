import Link from "next/link";
import Panel from "@/components/data/Panel/Panel";
import RadialGauge from "@/components/data/charts/RadialGauge";
import { IconArrowUp, IconInfo } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./dashboard.module.css";

export default function CashbackCard({ rate, tier, earned, cap, nextTier }) {
  const progress = earned / cap;
  return (
    <Panel
      title="Cashback rate"
      eyebrow={tier}
      actions={
        <Link href="/rewards/cashback" className={styles.iconLink} aria-label="How cashback works">
          <IconInfo size={18} />
        </Link>
      }
    >
      <div className={styles.gaugeWrap}>
        <RadialGauge
          progress={progress}
          label={`${rate}% flat cashback. ${formatMoney(earned)} of the ${formatMoney(cap, { decimals: 0 })} monthly cap earned.`}
        >
          <span className={`bm_tabular ${styles.gaugeValue}`}>{rate}%</span>
          <span className={styles.gaugeLabel}>Flat cashback</span>
        </RadialGauge>
      </div>

      <div className={`bm_glass_sub ${styles.capBox}`}>
        <div className={styles.capRow}>
          <span className="bm_text_muted">Earned</span>
          <span className="bm_tabular">
            <strong>{formatMoney(earned)}</strong>{" "}
            <span className="bm_text_muted">/ {formatMoney(cap, { decimals: 0 })}</span>
          </span>
        </div>
        <div className={styles.capTrack} aria-hidden>
          <span className={styles.capFill} style={{ width: `${Math.min(100, progress * 100)}%` }} />
        </div>
        <p className={styles.nextTier}>
          <IconArrowUp size={13} strokeWidth={2.4} />
          {nextTier}
        </p>
      </div>
    </Panel>
  );
}
