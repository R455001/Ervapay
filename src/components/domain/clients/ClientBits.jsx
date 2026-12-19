import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import Badge from "@/components/ui/Badge/Badge";
import { AD_PLATFORMS } from "@/lib/ads/platforms";
import { scoreBand } from "@/lib/credit/score";
import styles from "./clients.module.css";

const TINTS = ["1", "2", "3", "4"];
const tintFor = (id = "") => TINTS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];

export const clientInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** Client logo stand-in: initials on a chart-color tile. */
export function ClientMark({ client, size = "md" }) {
  return (
    <span className={styles.mark} data-tint={tintFor(client.id)} data-size={size} aria-hidden>
      {client.monogram ?? clientInitials(client.name)}
    </span>
  );
}

/** Connected ad platforms as small letter tiles. */
export function PlatformMarks({ ids, showCount = true }) {
  if (!ids.length) return <span className="bm_text_muted">Not connected yet</span>;
  const names = ids.map((id) => AD_PLATFORMS.find((p) => p.id === id)?.label ?? id);
  return (
    <span className={styles.platforms}>
      <span className={styles.platformRow} role="img" aria-label={`Connected: ${names.join(", ")}`}>
        {ids.map((id) => (
          <PlatformLogo key={id} id={id} size={24} round className={styles.platform} />
        ))}
      </span>
      {showCount && <span className="bm_text_muted">{ids.length} connected</span>}
    </span>
  );
}

/** BizzScore number + band, e.g. "742 Good". */
export function ScoreChip({ score }) {
  if (score == null) return <span className="bm_text_muted">No score yet</span>;
  const band = scoreBand(score);
  return (
    <span className={styles.score}>
      <strong className="bm_tabular">{score}</strong>
      <Badge tone={band.tone}>{band.label}</Badge>
    </span>
  );
}

const STATUS = {
  active: { tone: "success", label: "Active" },
  invited: { tone: "info", label: "Invited" },
  paused: { tone: "neutral", label: "Paused" },
};

export function ClientStatus({ status }) {
  const s = STATUS[status] ?? STATUS.active;
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}
