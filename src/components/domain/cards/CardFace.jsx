import styles from "./CardFace.module.css";

/** Card colors a user can pick (Issue card, C7). Keys are stored on the card. */
export const CARD_COLORS = ["blue", "teal", "violet", "coral", "graphite", "ocean"];

/**
 * Virtual card visual. Text scales with the card's own width (container
 * units), so the same component works in the grid, the drawer and C7.
 *   number  full number when revealed; otherwise only last4 is shown
 */
export default function CardFace({
  label = "Corporate",
  holder,
  last4,
  number,
  exp,
  color = "blue",
  frozen = false,
  cancelled = false,
}) {
  const groups = number ? number.match(/.{1,4}/g) : ["••••", "••••", "••••", last4 ?? "••••"];
  return (
    <div
      className={`${styles.face} ${styles[color] ?? styles.blue}`}
      data-frozen={frozen || undefined}
      data-cancelled={cancelled || undefined}
      role="img"
      aria-label={`${label} card ending ${last4}${frozen ? ", frozen" : ""}${cancelled ? ", cancelled" : ""}`}
    >
      <div className={styles.top}>
        <span className={styles.brand} aria-hidden>
          BM
        </span>
        <span className={`bm_truncate ${styles.label}`}>{label}</span>
        {frozen ? (
          <span className={styles.flag}>Frozen</span>
        ) : cancelled ? (
          <span className={styles.flag}>Cancelled</span>
        ) : (
          <svg className={styles.contactless} viewBox="0 0 24 24" aria-hidden>
            <path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17" />
          </svg>
        )}
      </div>

      <p className={`bm_tabular ${styles.number}`} aria-hidden>
        {groups.map((g, i) => (
          <span key={i}>{g}</span>
        ))}
      </p>

      <div className={styles.bottom}>
        {holder && (
          <div className={styles.meta}>
            <span className={styles.metaLabel}>Cardholder</span>
            <span className="bm_truncate">{holder}</span>
          </div>
        )}
        <div className={styles.meta}>
          <span className={styles.metaLabel}>Expires</span>
          <span className="bm_tabular">{exp}</span>
        </div>
        <span className={styles.network} aria-hidden>
          VISA
        </span>
      </div>
    </div>
  );
}
