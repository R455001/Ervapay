import Link from "next/link";
import Button from "@/components/ui/Button/Button";
import { IconCheck, IconClock, IconInfo, IconShieldCheck } from "@/components/icons";
import styles from "./onboarding.module.css";

const when = (at) =>
  at
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(
        at,
      )
    : "Received";

const COPY = {
  in_review: {
    icon: IconShieldCheck,
    title: "Your business is under review",
    text: "This usually takes 1–2 business days. We'll email you when it's done.",
  },
  action_required: {
    icon: IconInfo,
    title: "We need a few more details",
    text: "Our banking partner asked for more information before they can finish the review.",
  },
  verified: {
    icon: IconCheck,
    title: "Your business is verified",
    text: "You're all set. Wallet and cards are being switched on for your account.",
  },
  rejected: {
    icon: IconInfo,
    title: "We couldn't verify your business",
    text: "Our banking partner wasn't able to approve the application. Contact support and we'll explain the next steps.",
  },
};

function timeline(status, submittedAt) {
  const checks = {
    in_review: ["current", "In progress"],
    action_required: ["current", "Needs your input"],
    verified: ["done", "Completed"],
    rejected: ["done", "Not approved"],
  }[status];
  const ready = status === "verified" ? ["current", "Almost there"] : ["upcoming", "Upcoming"];
  return [
    { title: "Application submitted", text: when(submittedAt), state: "done", label: "Completed" },
    {
      title: "Business and owner checks",
      text: "Our banking partner checks the company registration and the people you listed.",
      state: checks[0],
      label: checks[1],
    },
    {
      title: "Wallet and cards",
      text: "Your account details, limits and first cards are prepared.",
      state: ready[0],
      label: ready[1],
    },
  ];
}

/** KYB status after the agency submitted the verification form. */
export default function ReviewStatus({ status, dueCount = 0, submittedAt, email, canEdit }) {
  const copy = COPY[status] ?? COPY.in_review;
  const Icon = copy.icon;

  return (
    <main className={styles.review}>
      <section className={`bm_glass ${styles.reviewCard}`} aria-labelledby="review-title">
        <span className={styles.statusIcon} data-status={status} aria-hidden>
          <Icon size={32} />
        </span>
        <div>
          <h1 id="review-title" className={styles.reviewTitle}>
            {copy.title}
          </h1>
          <p className={styles.reviewText}>
            {copy.text}
            {status === "action_required" && dueCount > 0 && (
              <> {dueCount === 1 ? "1 item is" : `${dueCount} items are`} still needed.</>
            )}
          </p>
        </div>

        <div className={`bm_glass_sub ${styles.timeline}`}>
          <p className={styles.eyebrow}>Verification progress</p>
          <ol>
            {timeline(status, submittedAt).map((s, i) => (
              <li
                key={s.title}
                className={styles.tlItem}
                data-state={s.state}
                aria-current={s.state === "current" ? "step" : undefined}
              >
                <span className={styles.tlDot} aria-hidden>
                  {s.state === "done" ? <IconCheck size={14} strokeWidth={3} /> : s.state === "upcoming" ? i + 1 : null}
                </span>
                <span className={styles.tlTitle}>{s.title}</span>
                <span className={styles.tlState}>{s.label}</span>
                <span className={styles.tlText}>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.reviewActions}>
          {status === "verified" ? (
            <Button href="/dashboard" size="lg">
              Go to dashboard
            </Button>
          ) : status === "action_required" && canEdit ? (
            <Button href="/onboarding" size="lg">
              Continue verification
            </Button>
          ) : (
            <Button href="mailto:support@bizzmoney.app?subject=Business%20verification" variant="secondary" size="lg">
              Contact support
            </Button>
          )}
          {status !== "verified" && (
            <Link href="/dashboard" className={styles.textLink}>
              <IconClock size={14} /> Explore the dashboard while you wait
            </Link>
          )}
        </div>

        <p className={styles.notify}>
          Updates go to <strong className={styles.notifyEmail}>{email}</strong>
        </p>
      </section>
    </main>
  );
}
