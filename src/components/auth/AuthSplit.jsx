import Link from "next/link";
import styles from "./auth.module.css";

function Logo() {
  return (
    <Link href="/login" className={styles.logo}>
      <span className={styles.monogram} aria-hidden>
        BM
      </span>
      BizzMoney
    </Link>
  );
}

/** Glowing orb artwork with an icon and two chips (B1/B2 left side). */
function Artwork({ icon: Icon, chips }) {
  return (
    <div className={styles.art} aria-hidden>
      <svg className={styles.lines} viewBox="0 0 520 300">
        <path d="M10 270 C 90 160, 150 150, 220 190" />
        <path className={styles.dashed} d="M20 285 C 120 240, 180 230, 250 250" />
        <path d="M300 120 C 360 60, 430 50, 510 70" />
        <path className={styles.dashed} d="M310 150 C 380 120, 440 140, 510 100" />
      </svg>
      <div className={styles.orb}>
        <span className={styles.orbCore}>
          <Icon size={40} />
        </span>
      </div>
      {chips.map((c, i) => (
        <span key={c} className={`${styles.chip} ${i === 0 ? styles.chipTop : styles.chipBottom}`}>
          <span className={styles.chipDot} />
          {c}
        </span>
      ))}
    </div>
  );
}

/**
 * Sign-in / sign-up layout (B1, B2): artwork + message on the left (from
 * 1024px), the form card on the right. Phones show the logo and the card.
 */
export default function AuthSplit({ icon, chips, heading, text, children }) {
  return (
    <div className={styles.split}>
      <section className={styles.side}>
        <Logo />
        <Artwork icon={icon} chips={chips} />
        <div className={styles.message}>
          <h1>{heading}</h1>
          <p>{text}</p>
        </div>
      </section>
      <main className={styles.formSide}>
        <div className={styles.mobileLogo}>
          <Logo />
        </div>
        {children}
      </main>
    </div>
  );
}

/** Centered layout (B3): logo bar + one card. */
export function AuthCentered({ badge, children }) {
  return (
    <div className={styles.centered}>
      <header className={styles.centeredBar}>
        <Logo />
        {badge && (
          <span className={styles.badge}>
            <span className={styles.chipDot} />
            {badge}
          </span>
        )}
      </header>
      <main className={styles.centeredMain}>{children}</main>
    </div>
  );
}

/** Glass card with title + subtitle used by every auth screen. */
export function AuthCard({ title, subtitle, aside, icon: Icon, width = "md", children }) {
  return (
    <div className={`bm_glass ${styles.card} ${styles[width]}`}>
      {Icon && (
        <span className={styles.cardIcon} aria-hidden>
          <Icon size={20} />
        </span>
      )}
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle}>{title}</h2>
          {subtitle && <p className={styles.cardSubtitle}>{subtitle}</p>}
        </div>
        {aside && <span className={styles.cardAside}>{aside}</span>}
      </div>
      {children}
    </div>
  );
}

/** Small "Demo" note so demo credentials are never mistaken for real ones. */
export function DemoHint({ label = "Demo", children }) {
  return (
    <p className={styles.demo}>
      <strong>{label}</strong> {children}
    </p>
  );
}
