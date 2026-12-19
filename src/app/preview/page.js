import Button from "@/components/ui/Button/Button";
import { IconArrowUpRight, IconCard, IconPlus, IconTransactions, IconWallet } from "@/components/icons";
import ToastDemo from "./ToastDemo";
import styles from "./page.module.css";

/**
 * Phase 0 foundation preview — checks tokens, glass, font, icons and the
 * Button pattern in one place. Replaced by the real dashboard in Phase 2.
 */
const kpis = [
  { label: "Total balance", value: "$53,000", change: "+5.5%", up: true, Icon: IconWallet },
  { label: "Card spend (month)", value: "$12,480", change: "+2.1%", up: true, Icon: IconCard },
  { label: "Transactions", value: "1,284", change: "-1.4%", up: false, Icon: IconTransactions },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.monogram} aria-hidden>
            BM
          </span>
          <span className="fs_18 fw_700">BizzMoney</span>
        </div>
        <span className="fs_12 bm_text_muted">Phase 0 · foundation preview</span>
      </header>

      <section className={styles.kpis} aria-label="Sample KPIs">
        {kpis.map(({ label, value, change, up, Icon }) => (
          <article key={label} className={`bm_glass ${styles.kpi}`}>
            <div>
              <p className="fs_12 bm_text_muted">{label}</p>
              <p className="fs_24 fw_700 bm_tabular">
                {value} <span className={`fs_14 ${up ? "bm_text_success" : "bm_text_danger"}`}>{change}</span>
              </p>
            </div>
            <span className={styles.iconTile}>
              <Icon size={22} />
            </span>
          </article>
        ))}
      </section>

      <section className={`bm_glass ${styles.panel}`}>
        <h1 className="fs_32">Welcome to BizzMoney</h1>
        <p className="bm_text_muted">
          Tokens, glass surface, Plus Jakarta Sans, icons and buttons are wired up. Change a color in{" "}
          <code>styles/tokens.css</code> and the whole UI follows — the glass stays.
        </p>
        <div className={styles.actions}>
          <Button icon={<IconPlus size={18} />}>Add funds</Button>
          <Button variant="secondary" iconRight={<IconArrowUpRight size={18} />}>
            Issue card
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Freeze</Button>
          <Button loading>Saving</Button>
          <ToastDemo />
        </div>
      </section>
    </main>
  );
}
