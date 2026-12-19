"use client";

import Link from "next/link";
import Button from "@/components/ui/Button/Button";
import AddFundsDialog from "@/components/domain/funding/AddFundsDialog";
import { IconCard, IconCheck, IconChevronRight, IconPlus, IconStore, IconUsers, IconWallet } from "@/components/icons";
import { isBusinessUser } from "@/lib/auth/nav";
import { useCurrentUser } from "@/lib/demo/session";
import styles from "./GetStarted.module.css";

const STEPS = [
  { id: "verify", title: "Verify your business", text: "Done — your account is approved.", done: true },
  { id: "funds", title: "Add funds", text: "Move money in by ACH, wire or card.", icon: IconWallet },
  {
    id: "card",
    title: "Issue your first card",
    text: "One card per ad account keeps spend clear.",
    icon: IconCard,
    href: "/cards",
  },
  {
    id: "client",
    title: "Invite a client",
    text: "Give them a wallet, cards and credit.",
    icon: IconStore,
    href: "/clients",
  },
  {
    id: "team",
    title: "Invite your team",
    text: "Finance and ad managers get their own access.",
    icon: IconUsers,
    href: "/team",
  },
];

/** Home for a brand-new agency or business (no money, cards or clients yet). */
export default function GetStarted() {
  const user = useCurrentUser();
  const firstName = user?.name.split(" ")[0];
  const business = isBusinessUser(user);
  // A normal business has no clients.
  const steps = business ? STEPS.filter((s) => s.id !== "client") : STEPS;
  const done = steps.filter((s) => s.done).length;
  return (
    <section className={`bm_glass ${styles.panel}`} aria-labelledby="get-started-title">
      <header className={styles.head}>
        <div>
          <h2 id="get-started-title" className={styles.title}>
            Welcome, {firstName}. Let&apos;s set up your {business ? "business" : "agency"}.
          </h2>
          <p className={styles.text}>
            {business
              ? `${steps.length - done} more steps and your team can start spending on ads.`
              : "Four more steps and your clients can start spending on ads."}
          </p>
        </div>
        <p className={styles.progressText}>
          <strong className="bm_tabular">
            {done} of {steps.length}
          </strong>{" "}
          done
        </p>
      </header>
      <span
        className={styles.track}
        role="progressbar"
        aria-label="Setup progress"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={steps.length}
      >
        <span style={{ width: `${(done / steps.length) * 100}%` }} />
      </span>

      <ol className={styles.steps}>
        {steps.map((s) => {
          const Icon = s.done ? IconCheck : s.icon;
          const body = (
            <>
              <span className={styles.stepIcon} data-done={s.done || undefined} aria-hidden>
                <Icon size={18} />
              </span>
              <span className={styles.stepText}>
                <span className={styles.stepTitle}>{s.title}</span>
                <span className={styles.stepHint}>{s.text}</span>
              </span>
              {!s.done && <IconChevronRight size={18} className={styles.chevron} aria-hidden />}
            </>
          );
          return (
            <li key={s.id}>
              {s.done ? (
                <div className={styles.step}>{body}</div>
              ) : s.id === "funds" ? (
                <AddFundsDialog
                  trigger={
                    <button type="button" className={styles.step}>
                      {body}
                    </button>
                  }
                />
              ) : (
                <Link href={s.href} className={styles.step}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <footer className={styles.foot}>
        <AddFundsDialog trigger={<Button icon={<IconPlus size={18} />}>Add funds</Button>} />
        <span className={styles.text}>Your balance, spend and cashback show here once money moves.</span>
      </footer>
    </section>
  );
}
