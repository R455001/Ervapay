"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button/Button";
import SignOutAction from "@/components/auth/SignOutAction";
import styles from "./onboarding.module.css";

/** Slim bar over KYB. Stripe saves each answer as it goes, so leaving is always safe. */
export default function OnboardingBar() {
  const onReview = usePathname().endsWith("/review");

  return (
    <header className={styles.bar}>
      <div className={styles.barStart}>
        <Link href="/onboarding" className={styles.logo}>
          <span className={styles.monogram} aria-hidden>
            BM
          </span>
          BizzMoney
        </Link>
        <span className={styles.badge}>{onReview ? "Verification" : "Business verification"}</span>
      </div>
      <div className={styles.barEnd}>
        {onReview ? (
          <SignOutAction variant="secondary" size="sm" />
        ) : (
          <Button href="/dashboard" variant="secondary" size="sm">
            Finish later
          </Button>
        )}
      </div>
    </header>
  );
}
