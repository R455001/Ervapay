"use client";

import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Modal, { ModalClose } from "@/components/ui/Modal/Modal";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import Callout from "@/components/ui/Callout/Callout";
import Menu from "@/components/ui/Menu/Menu";
import StatCard from "@/components/data/StatCard/StatCard";
import { IconCard, IconCheck, IconInfo, IconMegaphone, IconTransactions } from "@/components/icons";
import { AD_PLATFORMS } from "@/lib/ads/platforms";
import { formatMoney } from "@/lib/utils/format";
import styles from "./ads.module.css";

// Demo: ad accounts the platform would return after sign-in (BE-5: OAuth + list accounts).
const demoAccounts = (p) => [
  { id: `${p.id}-1`, name: `Northwind Outdoor – ${p.label}`, accountId: `${p.id.slice(0, 2)}_${p.id.length}1042` },
  { id: `${p.id}-2`, name: `Northwind Test – ${p.label}`, accountId: `${p.id.slice(0, 2)}_${p.id.length}2087` },
];

const cardOptions = (cards) =>
  cards.map((c) => ({
    value: c.last4,
    label: `${c.nickname} •••• ${c.last4}`,
    detail: `${formatMoney(c.limit - c.spent, { decimals: 0 })} left this month`,
    icon: IconCard,
  }));

/** Connect: sign in → pick the ad account → pick the card that pays (3 steps in one dialog). */
function ConnectDialog({ platform, cards, agencyName, onConnected, onClose }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const accounts = demoAccounts(platform);
  const [account, setAccount] = useState(accounts[0].id);
  const [card, setCard] = useState(cards[0]?.last4);

  async function next() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500)); // BE-5: OAuth popup, then the platform's account list
    setBusy(false);
    if (step < 2) return setStep(step + 1);
    const acc = accounts.find((a) => a.id === account);
    onConnected({ name: acc.name, accountId: acc.accountId, card });
  }

  const titles = [`Sign in to ${platform.label}`, "Choose the ad account", "Choose the card that pays"];
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={`Connect ${platform.label}`}
      description={`Step ${step + 1} of 3 · ${titles[step]}`}
      footer={
        <>
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <ModalClose>
              <Button variant="secondary">Cancel</Button>
            </ModalClose>
          )}
          <Button onClick={next} loading={busy} disabled={step === 2 && !card}>
            {step === 0 ? `Continue to ${platform.label}` : step === 1 ? "Use this account" : "Connect"}
          </Button>
        </>
      }
    >
      <div className={styles.dialogBody}>
        {step === 0 && (
          <p className={styles.muted}>
            {platform.label} opens in a new window. Sign in and allow BizzMoney to manage campaigns and read results.
            You can disconnect any time.
          </p>
        )}
        {step === 1 && (
          <ChoiceCards
            label="Ad account"
            value={account}
            onChange={setAccount}
            options={accounts.map((a) => ({ value: a.id, label: a.name, detail: `Account ${a.accountId}` }))}
          />
        )}
        {step === 2 &&
          (cards.length ? (
            <>
              <ChoiceCards label="Payment card" value={card} onChange={setCard} options={cardOptions(cards)} />
              <p className={styles.muted}>
                We add this card as the payment method in {platform.label}. Ads stop if the card&apos;s limit is
                reached.
              </p>
            </>
          ) : (
            <Callout tone="warning">
              You don&apos;t have a card yet. Ask {agencyName} for one on the Cards page.
            </Callout>
          ))}
      </div>
    </Modal>
  );
}

function ChangeCardDialog({ account, platform, cards, onSave, onClose }) {
  const [card, setCard] = useState(account.card);
  return (
    <Modal
      open
      onOpenChange={(v) => !v && onClose()}
      title={`Payment card for ${platform.label}`}
      description={account.name}
      footer={
        <>
          <ModalClose>
            <Button variant="secondary">Cancel</Button>
          </ModalClose>
          <Button disabled={card === account.card} onClick={() => onSave(card)}>
            Save card
          </Button>
        </>
      }
    >
      <ChoiceCards label="Payment card" value={card} onChange={setCard} options={cardOptions(cards)} />
    </Modal>
  );
}

export default function AdAccounts({ initialAccounts, cards, agencyName }) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [connecting, setConnecting] = useState(null);
  const [changing, setChanging] = useState(null);
  const byPlatform = Object.fromEntries(accounts.map((a) => [a.platform, a]));
  const connected = accounts.filter((a) => a.status === "connected");
  const attention = accounts.filter((a) => a.status === "needs_login");
  const spend30 = accounts.reduce((s, a) => s + (a.spend30 ?? 0), 0);

  const update = (platform, patch) =>
    setAccounts((list) => list.map((a) => (a.platform === platform ? { ...a, ...patch } : a)));

  return (
    <div className={styles.page}>
      <p className={styles.headText}>
        Connect each platform once. Ads are paid with cards from {agencyName}, so spend shows up in your wallet right
        away.
      </p>

      <section className={styles.kpis} aria-label="Ad accounts">
        <StatCard label="Ad spend, 30 days" value={formatMoney(spend30)} icon={IconMegaphone} />
        <StatCard
          label="Connected"
          value={`${connected.length} of ${AD_PLATFORMS.length}`}
          icon={IconCheck}
          glow="success"
        />
        <StatCard
          label="Cards in use"
          value={new Set(accounts.filter((a) => a.card).map((a) => a.card)).size}
          icon={IconCard}
          glow="info"
          note={`From ${agencyName}`}
        />
        <StatCard
          label="Needs attention"
          value={attention.length}
          icon={IconInfo}
          note={attention.length ? "Reconnect below" : "All good"}
        />
      </section>

      <ul className={styles.accountGrid} aria-label="Ad platforms">
        {AD_PLATFORMS.map((p) => {
          const a = byPlatform[p.id];
          const state = a?.status ?? "none";
          return (
            <li key={p.id} className={`bm_glass ${styles.accountCard}`} data-state={state}>
              <div className={styles.accountHead}>
                <PlatformLogo id={p.id} size={40} />
                <span className={styles.stack}>
                  <strong className={styles.accountTitle}>{p.label}</strong>
                  <span className={styles.muted}>{a ? a.name : p.blurb}</span>
                </span>
                {a && (
                  <Menu
                    label={`Actions for ${p.label}`}
                    items={[
                      {
                        label: "Sync now",
                        disabled: state !== "connected",
                        onSelect: () => {
                          update(p.id, { synced: "Just now" });
                          toast.success(`${p.label} synced`);
                        },
                      },
                      { label: "Change card", onSelect: () => setChanging(p.id) },
                      "separator",
                      {
                        label: "Disconnect",
                        tone: "danger",
                        onSelect: () => {
                          setAccounts((list) => list.filter((x) => x.platform !== p.id));
                          toast.success(`${p.label} disconnected`, {
                            description: "Campaigns there keep running in the platform but stop syncing here.",
                          });
                        },
                      },
                    ]}
                  />
                )}
              </div>

              {state === "none" ? (
                <div className={styles.accountFoot}>
                  <Button onClick={() => setConnecting(p.id)}>
                    Connect <span className="bm_sr_only">{p.label}</span>
                  </Button>
                </div>
              ) : (
                <>
                  <div className={styles.accountMeta}>
                    {state === "connected" ? (
                      <Badge tone="success" dot>
                        Connected
                      </Badge>
                    ) : (
                      <Badge tone="warning" dot>
                        Needs re-login
                      </Badge>
                    )}
                    <span className={`bm_tabular ${styles.muted}`}>ID {a.accountId}</span>
                  </div>
                  {state === "needs_login" && (
                    <Callout tone="warning">
                      The {p.label} sign-in expired. Reconnect so spend and results keep updating.
                    </Callout>
                  )}
                  <div className={styles.spend30}>
                    <span className={styles.muted}>Spend, 30 days</span>
                    <strong className="bm_tabular">{formatMoney(a.spend30 ?? 0)}</strong>
                  </div>
                  <div className={styles.accountFoot}>
                    <span className={styles.cardLine}>
                      <IconCard size={14} aria-hidden /> <span className="bm_tabular">•••• {a.card}</span> from{" "}
                      {agencyName}
                      <button type="button" className={styles.linkButton} onClick={() => setChanging(p.id)}>
                        Change <span className="bm_sr_only">card for {p.label}</span>
                      </button>
                    </span>
                    {state === "needs_login" ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          update(p.id, { status: "connected", synced: "Just now" });
                          toast.success(`${p.label} reconnected`);
                        }}
                      >
                        Reconnect
                      </Button>
                    ) : (
                      <span className={styles.synced}>
                        <IconTransactions size={12} aria-hidden /> Synced {a.synced}
                      </span>
                    )}
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <section className={`bm_glass ${styles.howTo}`} aria-labelledby="how-title">
        <h2 id="how-title" className={styles.sectionTitle}>
          How connecting works
        </h2>
        <ol className={styles.howSteps}>
          {[
            ["Sign in to the platform", "You sign in on the platform's own page. We never see your password."],
            ["Choose the ad account", "Pick which of your ad accounts to manage from here."],
            ["Choose the card", `Pick which ${agencyName} card pays for it. Spend shows in your wallet.`],
          ].map(([t, d], i) => (
            <li key={t}>
              <span className={styles.howNumber} aria-hidden>
                {i + 1}
              </span>
              <span className={styles.stack}>
                <strong>{t}</strong>
                <span className={styles.muted}>{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {connecting && (
        <ConnectDialog
          platform={AD_PLATFORMS.find((p) => p.id === connecting)}
          cards={cards}
          agencyName={agencyName}
          onClose={() => setConnecting(null)}
          onConnected={(v) => {
            const p = AD_PLATFORMS.find((x) => x.id === connecting);
            setAccounts((list) => [
              ...list,
              { id: `new-${p.id}`, platform: p.id, status: "connected", synced: "Just now", spend30: 0, ...v },
            ]);
            setConnecting(null);
            toast.success(`${p.label} connected`, { description: `${v.name} · paid by •••• ${v.card}` });
          }}
        />
      )}
      {changing && (
        <ChangeCardDialog
          account={byPlatform[changing]}
          platform={AD_PLATFORMS.find((p) => p.id === changing)}
          cards={cards}
          onClose={() => setChanging(null)}
          onSave={(card) => {
            update(changing, { card });
            setChanging(null);
            toast.success(`Payment card changed to •••• ${card}`);
          }}
        />
      )}
    </div>
  );
}
