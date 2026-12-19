import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import Link from "next/link";
import Badge, { StatusBadge } from "@/components/ui/Badge/Badge";
import Button from "@/components/ui/Button/Button";
import Panel from "@/components/data/Panel/Panel";
import StatCard from "@/components/data/StatCard/StatCard";
import RadialGauge from "@/components/data/charts/RadialGauge";
import { IconBank, IconCheck, IconTrendUp, IconWallet, IconMegaphone } from "@/components/icons";
import { AD_PLATFORMS, platformById } from "@/lib/ads/platforms";
import { SCORE_BANDS, SCORE_MAX, SCORE_MIN, scoreBand } from "@/lib/credit/score";
import { formatMoney } from "@/lib/utils/format";
import styles from "./client-home.module.css";

/** E5 — the client's home: money from the agency, ad accounts, campaigns, score. */
export default function ClientHome({ user, client, detail }) {
  const agency = user.agency.name;
  const available = client.credit.limit - client.credit.used;
  const band = scoreBand(client.score);
  const next = [...SCORE_BANDS].reverse().find((b) => b.min > client.score);
  const connected = new Set(detail.adAccounts.map((a) => a.platform));
  const campaignsOn = (platform) =>
    detail.campaigns.filter((k) => k.platform === platform && k.status === "active").length;
  const active = detail.campaigns.filter((k) => k.status === "active");

  return (
    <div className={styles.page}>
      <header className={styles.welcome}>
        <h1 className={styles.title}>Welcome back, {user.name.split(" ")[0]}</h1>
        <p className={styles.text}>
          Your ad accounts, campaigns and the money {agency} has set up for {client.name}.
        </p>
      </header>

      <section className={styles.kpis} aria-label="Key numbers">
        <StatCard label="Wallet balance" value={formatMoney(client.wallet)} icon={IconWallet} note={`From ${agency}`} />
        <StatCard
          label="Credit available"
          value={formatMoney(available)}
          icon={IconBank}
          glow="success"
          note={`of ${formatMoney(client.credit.limit, { decimals: 0 })} limit`}
        />
        <StatCard
          label="Ad spend this month"
          value={formatMoney(client.spendMonth)}
          icon={IconMegaphone}
          glow="info"
          trend={{ value: client.spendChange, label: "vs last month" }}
        />
        <StatCard
          label="ROAS"
          value={`${detail.totals.roas.toFixed(2)}×`}
          icon={IconTrendUp}
          note={`${active.length} active campaigns`}
        />
      </section>

      <Panel
        title="Your ad accounts"
        description="Connect each platform once. Ads are paid with the cards from your agency."
        meta={<Badge tone="success">{connected.size} connected</Badge>}
      >
        <ul className={styles.platforms}>
          {AD_PLATFORMS.map((p) => {
            const on = connected.has(p.id);
            return (
              <li key={p.id} className={styles.platform} data-on={on || undefined}>
                <span className={styles.platformTop}>
                  <PlatformLogo id={p.id} size={36} />
                  {on && <IconCheck size={16} className={styles.check} aria-hidden />}
                </span>
                <strong>{p.label}</strong>
                {on ? (
                  <span className={styles.platformMeta}>Connected · {campaignsOn(p.id)} active</span>
                ) : (
                  <Button href="/client/ads/accounts" size="sm" variant="secondary">
                    Connect <span className="bm_sr_only">{p.label}</span>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className={styles.split}>
        <Panel
          title="Active campaigns"
          meta={<Badge>{active.length}</Badge>}
          actions={
            <Link href="/client/ads/campaigns" className={styles.link}>
              View all
            </Link>
          }
        >
          <table className={styles.table}>
            <caption className="bm_sr_only">Active campaigns</caption>
            <thead>
              <tr>
                <th scope="col">Campaign</th>
                <th scope="col" className={styles.right}>
                  Spend
                </th>
                <th scope="col" className={`${styles.right} ${styles.hideNarrow}`}>
                  CPA
                </th>
                <th scope="col" className={styles.right}>
                  ROAS
                </th>
              </tr>
            </thead>
            <tbody>
              {active.map((k) => (
                <tr key={k.id}>
                  <td>
                    <span className={styles.campaign}>
                      <strong>{k.name}</strong>
                      <span className={styles.meta}>
                        {platformById(k.platform)?.label} · <StatusBadge status="active" />
                      </span>
                    </span>
                  </td>
                  <td className={`bm_tabular ${styles.right}`}>{formatMoney(k.spend)}</td>
                  <td className={`bm_tabular ${styles.right} ${styles.hideNarrow}`}>{formatMoney(k.cpa)}</td>
                  <td className={`bm_tabular ${styles.right}`}>{k.roas.toFixed(2)}×</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className={styles.side}>
          <Panel title={`Cards from ${agency}`} meta={<Badge>{detail.cards.length}</Badge>}>
            <ul className={styles.cards}>
              {detail.cards.map((c) => {
                const used = Math.min(100, Math.round((c.spent / c.limit) * 100));
                return (
                  <li key={c.id} className={styles.cardItem}>
                    <span className={styles.cardHead}>
                      <strong>{c.nickname}</strong>
                      <span className="bm_tabular bm_text_muted">•••• {c.last4}</span>
                    </span>
                    <span className="bm_tabular">
                      {formatMoney(c.spent, { decimals: 0 })}{" "}
                      <span className="bm_text_muted">/ {formatMoney(c.limit, { decimals: 0 })} this month</span>
                    </span>
                    <span
                      className={styles.track}
                      role="meter"
                      aria-label={`${c.nickname}: ${used}% of limit used`}
                      aria-valuenow={used}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span style={{ width: `${used}%` }} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="BizzScore" meta={<Badge tone={band.tone}>{band.label}</Badge>}>
            <div className={styles.score}>
              <RadialGauge
                progress={(client.score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)}
                size={128}
                stroke={10}
                label={`BizzScore ${client.score} of ${SCORE_MAX}, ${band.label}`}
              >
                <strong className={`bm_tabular ${styles.scoreValue}`}>{client.score}</strong>
              </RadialGauge>
              <div className={styles.scoreText}>
                <p>
                  <strong>Credit limit {formatMoney(client.credit.limit, { decimals: 0 })}</strong> from {agency}
                </p>
                {next && (
                  <p className={styles.meta}>
                    {next.min - client.score} points to {next.label}
                  </p>
                )}
              </div>
            </div>
            <p className={styles.meta}>
              Based on on-time repayments, campaign results, steady spend and how much of your limit you use.
            </p>
            <Link href="/client/credit" className={styles.link}>
              How your score works
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}
