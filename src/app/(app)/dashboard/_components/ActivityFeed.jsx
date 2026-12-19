import Panel from "@/components/data/Panel/Panel";
import Button from "@/components/ui/Button/Button";
import { IconCard, IconTransactions, IconTrendUp, IconUserPlus } from "@/components/icons";
import styles from "./dashboard.module.css";

const KIND = {
  card: { icon: IconCard, tone: "brand" },
  limit: { icon: IconTrendUp, tone: "info" },
  transfer: { icon: IconTransactions, tone: "success" },
  team: { icon: IconUserPlus, tone: "neutral" },
};

export default function ActivityFeed({ items }) {
  return (
    <Panel title="Recent activity" eyebrow="Card and account events">
      <ol className={styles.timeline}>
        {items.map((item) => {
          const { icon: Icon, tone } = KIND[item.kind] ?? KIND.team;
          return (
            <li key={item.id} className={styles.timelineItem}>
              <span
                className={`${styles.timelineDot} ${styles[`dot${tone[0].toUpperCase()}${tone.slice(1)}`]}`}
                aria-hidden
              >
                <Icon size={14} strokeWidth={2.2} />
              </span>
              <div className={styles.stack}>
                <p className={styles.strong}>{item.title}</p>
                <p className={styles.sub}>{item.body}</p>
                <p className={`bm_tabular ${styles.time}`} data-fresh={item.fresh || undefined}>
                  {item.time}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      <Button href="/settings" variant="secondary" className={styles.fullButton}>
        View audit log
      </Button>
    </Panel>
  );
}
