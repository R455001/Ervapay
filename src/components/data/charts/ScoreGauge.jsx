import { SCORE_BANDS, SCORE_MAX, SCORE_MIN, scoreBand } from "@/lib/credit/score";

const BAND_COLOR = {
  success: "var(--success)",
  info: "var(--info)",
  warning: "var(--warning)",
  neutral: "color-mix(in oklab, var(--text) 30%, transparent)",
};

/**
 * Half-ring gauge for a BizzScore (300–900). Each band is drawn in its own
 * status color and named underneath, so the color is never the only cue.
 */
export default function ScoreGauge({ score, size = 280 }) {
  const stroke = 16;
  const r = size / 2 - stroke;
  const cx = size / 2;
  const cy = size / 2;
  const angle = (v) => Math.PI * (1 - (v - SCORE_MIN) / (SCORE_MAX - SCORE_MIN));
  const point = (v) => [cx + r * Math.cos(angle(v)), cy - r * Math.sin(angle(v))];
  const arc = (from, to) => {
    const [x1, y1] = point(from);
    const [x2, y2] = point(to);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const bands = [...SCORE_BANDS].reverse().map((b, i, all) => ({ ...b, to: all[i + 1]?.min ?? SCORE_MAX }));
  const band = scoreBand(score);
  const [mx, my] = point(score);

  return (
    <div
      className="relative grid justify-items-center"
      role="img"
      aria-label={`BizzScore ${score} out of ${SCORE_MAX}, ${band.label}`}
    >
      <svg width={size} height={size / 2 + stroke} viewBox={`0 0 ${size} ${size / 2 + stroke}`} aria-hidden>
        {bands.map((b) => (
          <path
            key={b.label}
            d={arc(b.min + 2, b.to - 2)}
            fill="none"
            stroke={BAND_COLOR[b.tone]}
            strokeOpacity={b.label === band.label ? 1 : 0.35}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        ))}
        <circle cx={mx} cy={my} r={stroke / 2 + 4} fill="var(--bg)" stroke="var(--text)" strokeWidth={3} />
      </svg>
      <div className="absolute bottom-2 flex flex-col items-center">
        <strong className="bm_tabular text-[48px] leading-none font-extrabold tracking-[-0.03em]">{score}</strong>
        <span className="bm_tabular text-12 text-muted">of {SCORE_MAX}</span>
      </div>
      <div className="bm_tabular flex w-full justify-between text-12 text-muted" aria-hidden>
        <span>{SCORE_MIN}</span>
        <span>{SCORE_MAX}</span>
      </div>
    </div>
  );
}
