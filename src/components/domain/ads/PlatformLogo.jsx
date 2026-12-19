import { PLATFORM_LOGOS } from "@/components/icons/brands";
import { platformById } from "@/lib/ads/platforms";
import styles from "./PlatformLogo.module.css";

/**
 * A platform's own logo on its tile (white, or Snapchat yellow).
 *   size   tile size in px; the logo takes ~58% of it
 *   round  circle instead of rounded square (stacked lists)
 *   label  give the logo a name for screen readers; otherwise it's decorative
 */
export default function PlatformLogo({ id, size = 32, round = false, label = false, className }) {
  const logo = PLATFORM_LOGOS[id];
  if (!logo) return null;
  const name = platformById(id)?.label ?? id;
  return (
    <span
      className={[styles.tile, className].filter(Boolean).join(" ")}
      data-round={round || undefined}
      style={{ width: size, height: size, background: logo.bg }}
      {...(label ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
      title={name}
    >
      <svg
        viewBox="0 0 16 16"
        width={Math.round(size * 0.58)}
        height={Math.round(size * 0.58)}
        fill={logo.fg}
        aria-hidden
        focusable="false"
      >
        <path d={logo.path} fillRule={logo.evenOdd ? "evenodd" : undefined} />
      </svg>
    </span>
  );
}
