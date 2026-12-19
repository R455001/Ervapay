"use client";

import { toast } from "sonner";
import Badge from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import CopyButton from "@/components/ui/CopyButton/CopyButton";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import DataTable from "@/components/data/DataTable/DataTable";
import { IconCheck, IconGift, IconSend, IconUserPlus } from "@/components/icons";
import { formatMoney } from "@/lib/utils/format";
import styles from "./rewards.module.css";

const STATUS = {
  invited: { tone: "neutral", label: "Invited" },
  signed_up: { tone: "info", label: "Signed up" },
  verifying: { tone: "info", label: "Verifying" },
  spending: { tone: "brand", label: "Spending" },
  rewarded: { tone: "success", label: "Rewarded" },
};

export default function Refer({ referral, referrals }) {
  const signedUp = referrals.filter((r) => r.status !== "invited").length;
  const rewarded = referrals.filter((r) => r.status === "rewarded").length;
  const mail = `mailto:?subject=${encodeURIComponent("Try BizzMoney for client ad spend")}&body=${encodeURIComponent(`Sign up with my link and we both get ${formatMoney(referral.reward, { decimals: 0 })} in ad credits: ${referral.link}`)}`;

  const columns = [
    { key: "name", header: "Agency", render: (r) => <strong>{r.name}</strong> },
    { key: "invited", header: "Invited", render: (r) => <span className="bm_tabular">{r.invited}</span> },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <Badge tone={STATUS[r.status].tone} dot>
          {STATUS[r.status].label}
        </Badge>
      ),
    },
    {
      key: "progress",
      header: `Client spend to ${formatMoney(referral.target, { decimals: 0, compact: true })}`,
      render: (r) => {
        const pct = Math.min(100, Math.round((r.spend / referral.target) * 100));
        return (
          <span className={styles.progress}>
            <span className="bm_tabular">
              {formatMoney(r.spend, { decimals: 0 })} <span className="bm_text_muted">· {pct}%</span>
            </span>
            <span
              className={styles.track}
              role="meter"
              aria-label={`${pct}% of the spend needed`}
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${pct}%` }} />
            </span>
          </span>
        );
      },
    },
    {
      key: "reward",
      header: "Reward",
      align: "right",
      render: (r) =>
        r.status === "rewarded" ? (
          <strong className={`bm_tabular ${styles.earned}`}>+{formatMoney(referral.reward, { decimals: 0 })}</strong>
        ) : r.status === "spending" ? (
          <span className="bm_tabular bm_text_muted">
            {formatMoney(referral.target - r.spend, { decimals: 0 })} to go
          </span>
        ) : (
          <span className="bm_text_muted">—</span>
        ),
    },
  ];

  return (
    <div className={styles.page}>
      <section className={`bm_glass ${styles.linkPanel}`} aria-labelledby="ref-title">
        <div className={styles.stack}>
          <h2 id="ref-title" className={styles.title}>
            Invite other agencies
          </h2>
          <p className={styles.muted}>
            You both get {formatMoney(referral.reward, { decimals: 0 })} in ad credits once their clients spend{" "}
            {formatMoney(referral.target, { decimals: 0 })} on BizzMoney cards.
          </p>
        </div>
        <div className={styles.linkRow}>
          <span className={`bm_truncate ${styles.linkBox}`}>{referral.link}</span>
          <CopyButton value={referral.link} label="referral link" />
          <Button href={mail} variant="secondary" size="sm" icon={<IconSend size={14} />}>
            Email
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              navigator.clipboard?.writeText(referral.link);
              toast.success("Link copied", { description: "Paste it into a LinkedIn post or message." });
            }}
          >
            LinkedIn
          </Button>
        </div>
      </section>

      <ol className={styles.steps}>
        {[
          ["Share your link", "Send it to agencies you know."],
          ["They sign up and get verified", "Business verification usually takes 1–2 days."],
          [
            `You both get ${formatMoney(referral.reward, { decimals: 0 })}`,
            `In ad credits, after their clients spend ${formatMoney(referral.target, { decimals: 0 })}.`,
          ],
        ].map(([t, d], i) => (
          <li key={t} className="bm_glass">
            <span className={styles.stepNumber} aria-hidden>
              {i + 1}
            </span>
            <span className={styles.stack}>
              <strong>{t}</strong>
              <span className={styles.muted}>{d}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className={styles.kpis} aria-label="Referrals">
        <StatCard label="Invited" value={referrals.length} icon={IconSend} />
        <StatCard label="Signed up" value={signedUp} icon={IconUserPlus} glow="info" />
        <StatCard label="Rewarded" value={rewarded} icon={IconCheck} glow="success" />
        <StatCard
          label="Credits earned"
          value={formatMoney(rewarded * referral.reward, { decimals: 0 })}
          icon={IconGift}
        />
      </section>

      <Panel title="Your referrals">
        <DataTable
          caption="Referrals"
          columns={columns}
          rows={referrals}
          emptyMessage="No referrals yet — share your link."
        />
      </Panel>
      <p className={styles.muted}>
        Rewards are ad credits and expire after 12 months. We check every referral for fraud before paying.
      </p>
    </div>
  );
}
