import { themeStyle } from "@/lib/theme/theme";
import styles from "./branding.module.css";

const NAV = ["Home", "Wallet", "Cards", "Transactions"];
const KPIS = [
  ["Wallet balance", "$53,000"],
  ["Ad spend", "$12,480"],
  ["Active cards", "24"],
];

/**
 * Small dashboard drawn with the draft colors — the same glass rules as the
 * app (surface at 64% + blur over the glow), so it shows what Save will do.
 */
export default function ThemePreview({ colors, logo }) {
  return (
    <div className={styles.preview} style={themeStyle(colors)} aria-hidden>
      <div className={styles.pvGlow} />
      <aside className={styles.pvSidebar}>
        <div className={styles.pvBrand}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" />
          ) : (
            <>
              <span className={styles.pvMonogram}>BM</span>
              <span>BizzMoney</span>
            </>
          )}
        </div>
        {NAV.map((n, i) => (
          <span key={n} className={styles.pvNav} data-active={i === 0 || undefined}>
            {n}
          </span>
        ))}
      </aside>
      <div className={styles.pvMain}>
        <div className={styles.pvKpis}>
          {KPIS.map(([label, value]) => (
            <div key={label} className={styles.pvGlass}>
              <span className={styles.pvLabel}>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className={`${styles.pvGlass} ${styles.pvChart}`}>
          <div className={styles.pvChartHead}>
            <strong>Spend overview</strong>
            <span className={styles.pvLabel}>Last 7 days</span>
          </div>
          <svg viewBox="0 0 300 90" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pv-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.45" />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 70 C40 60 60 30 100 40 S160 75 200 45 S260 15 300 20 V90 H0 Z" fill="url(#pv-fill)" />
            <path
              d="M0 70 C40 60 60 30 100 40 S160 75 200 45 S260 15 300 20"
              fill="none"
              stroke="var(--brand)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className={`${styles.pvGlass} ${styles.pvRow}`}>
          <span className={styles.pvText}>
            <strong>Meta Ads – US</strong>
            <span className={styles.pvLabel}>Card •••• 4821</span>
          </span>
          <span className={styles.pvButton}>Add funds</span>
        </div>
      </div>
    </div>
  );
}
