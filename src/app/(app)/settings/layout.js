import { Suspense } from "react";
import SettingsTabs, { SettingsTabsFallback } from "./_components/SettingsTabs";
import styles from "./_components/settings.module.css";

/** Settings: General · Branding · Security (D2). API & webhooks and billing come later. */
export default function SettingsLayout({ children }) {
  return (
    <div className={styles.page}>
      {/* usePathname inside → Suspense (Cache Components) */}
      <Suspense fallback={<SettingsTabsFallback />}>
        <SettingsTabs />
      </Suspense>
      {children}
    </div>
  );
}
