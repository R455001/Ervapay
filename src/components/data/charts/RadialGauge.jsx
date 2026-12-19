/**
 * Ring gauge for one value (e.g. cashback earned vs the monthly cap).
 *   progress  0–1 fill of the ring
 *   label     accessible description; children render in the middle
 */
export default function RadialGauge({ progress, size = 168, stroke = 12, label, children }) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <div
      className="relative mx-auto grid place-items-center [&_svg]:absolute [&_svg]:inset-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="stroke-chart-track" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-info [filter:drop-shadow(0_0_6px_color-mix(in_oklab,var(--info)_45%,transparent))]"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="relative flex flex-col items-center text-center">{children}</div>
    </div>
  );
}
