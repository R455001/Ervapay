import { Suspense } from "react";
import OnboardingBar from "./onboarding/_components/OnboardingBar";
import AgencyOnly from "./onboarding/_components/AgencyOnly";
import styles from "./onboarding/_components/onboarding.module.css";

/** Business verification (KYB) — slim top bar instead of the app shell. */
export default function OnboardingLayout({ children }) {
  return (
    <div className={styles.shell}>
      {/* usePathname inside → Suspense (Cache Components) */}
      <Suspense fallback={<div className={styles.barFallback} />}>
        <OnboardingBar />
      </Suspense>
      <AgencyOnly>{children}</AgencyOnly>
    </div>
  );
}
