"use client";

import Callout from "@/components/ui/Callout/Callout";
import { IconInfo } from "@/components/icons";
import DemoKybForm from "./DemoKybForm";
import styles from "./onboarding.module.css";

const NEEDS = [
  ["Business details", "Legal name, EIN and what your agency does"],
  ["Registered address", "The address on file with your state"],
  ["Owners & a controller", "Everyone with 25% or more, plus one person in charge"],
  ["Representative", "Date of birth, address and the last 4 of their SSN"],
];

const HEADINGS = {
  start: ["Business details", "It takes about 10 minutes. You can stop and come back any time."],
  resume: ["Pick up where you left off", "Your answers so far are saved."],
  update: ["A few more details", "We need a little more before your account can open."],
};

/** Two-column frame: what you'll need · the form card. */
export function KybFrame({ mode = "start", loading = false, children }) {
  const [title, text] = HEADINGS[mode];
  return (
    <main className={styles.wizard} aria-busy={loading || undefined}>
      <aside className={`bm_glass ${styles.tracker}`} aria-label="What you'll need">
        <p className={styles.eyebrow}>Business verification</p>
        <h1 className={styles.trackerTitle}>Verify your business</h1>
        <p className={styles.trackerText}>Required by our banking partner before you can hold money or issue cards.</p>
        <ol className={styles.steps}>
          {NEEDS.map(([label, hint], i) => (
            <li key={label} className={styles.stepItem} data-state="upcoming">
              <div className={styles.stepLink}>
                <span className={styles.stepMark} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={styles.stepText}>
                  <span className={styles.stepLabel}>{label}</span>
                  <span className={styles.stepHint}>{hint}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.trackerNote}>
          <IconInfo size={14} /> Bank accounts are linked later, from Wallet.
        </p>
      </aside>
      <section className={`bm_glass ${styles.card}`} aria-labelledby="kyb-title">
        <header className={styles.cardHead}>
          <h2 id="kyb-title" className={styles.cardTitle}>
            {title}
          </h2>
          <p className={styles.cardText}>{text}</p>
        </header>
        {loading ? <div className={styles.formSkeleton} aria-hidden /> : children}
      </section>
    </main>
  );
}

export default function KybOnboarding({ canEdit, mode }) {
  return (
    <KybFrame mode={mode}>
      {canEdit ? (
        <DemoKybForm />
      ) : (
        <Callout>Only an admin of your agency can complete verification. Ask them to sign in and finish it.</Callout>
      )}
    </KybFrame>
  );
}
