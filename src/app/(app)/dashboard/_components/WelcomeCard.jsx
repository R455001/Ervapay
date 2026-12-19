"use client";

import Button from "@/components/ui/Button/Button";
import AddFundsDialog from "@/components/domain/funding/AddFundsDialog";
import { IconCard, IconPlus, IconUserPlus } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import { isBusinessUser } from "@/lib/auth/nav";
import { useCurrentUser } from "@/lib/demo/session";
import styles from "./dashboard.module.css";

export default function WelcomeCard({ pendingReview, autoTopUpRemaining }) {
  const user = useCurrentUser();
  const firstName = user?.name.split(" ")[0];
  return (
    <section className={`bm_glass ${styles.welcome}`} aria-labelledby="welcome-title">
      <div className={styles.welcomeGlow} aria-hidden />
      <svg className={styles.welcomeArt} viewBox="0 0 400 220" aria-hidden>
        <path d="M-10 210 C 90 200, 160 120, 250 110 S 360 40, 420 10" />
        <path d="M-10 225 C 110 215, 170 150, 260 140 S 370 70, 420 45" />
        <circle cx="330" cy="70" r="46" />
      </svg>

      <div className={styles.welcomeText}>
        <h1 id="welcome-title" className={styles.welcomeTitle}>
          Welcome back, {firstName}
        </h1>
        <p className={styles.welcomeBody}>
          Here&rsquo;s what is happening across your accounts and ad campaigns today. You have{" "}
          <strong>{pendingReview} transactions pending</strong> review and{" "}
          <strong className={`bm_tabular ${styles.positive}`}>
            {formatMoney(autoTopUpRemaining, { decimals: 0 })}
          </strong>{" "}
          left before your auto top-up threshold.
        </p>
      </div>

      <div className={styles.welcomeActions}>
        <AddFundsDialog trigger={<Button icon={<IconPlus size={18} />}>Add funds</Button>} />
        <Button href="/cards" variant="secondary" icon={<IconCard size={18} />}>
          Issue card
        </Button>
        {isBusinessUser(user) ? (
          <Button href="/team" variant="secondary" icon={<IconUserPlus size={18} />}>
            Invite teammate
          </Button>
        ) : (
          <Button href="/clients" variant="secondary" icon={<IconUserPlus size={18} />}>
            Invite client
          </Button>
        )}
      </div>
    </section>
  );
}
