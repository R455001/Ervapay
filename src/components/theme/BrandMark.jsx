"use client";

import { useClientReady } from "@/lib/hooks/useClientReady";
import { useTheme } from "@/lib/stores/theme";

/**
 * Workspace logo: the agency's uploaded dark-background logo, or a monogram +
 * name (BizzMoney by default; the agency's name in the client app).
 * `classes` = { monogram, wordmark, wordmarkSub, logo }.
 */
export default function BrandMark({ classes, name = "BizzMoney", monogram = "BM", subtitle, tag }) {
  const ready = useClientReady();
  const logo = useTheme((s) => s.logos.dark);

  if (ready && logo) {
    // Data URL from Settings → Branding; next/image adds nothing for these.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt="Workspace logo" className={classes.logo} />;
  }
  return (
    <>
      <span className={classes.monogram} aria-hidden>
        {monogram}
      </span>
      <span className={classes.wordmark}>
        {name}
        {tag && <span className={classes.wordmarkTag}>{tag}</span>}
        {subtitle && <span className={classes.wordmarkSub}>{subtitle}</span>}
      </span>
    </>
  );
}
