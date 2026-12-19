"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import { IconCheck, IconChevronRight } from "@/components/icons";
import { useClientReady } from "@/lib/hooks/useClientReady";
import { useBuiltCampaigns } from "@/lib/stores/ads";
import { platformById } from "@/lib/ads/platforms";
import { estimateAudience, compactPeople } from "@/lib/ads/specs";
import { formatMoney } from "@/lib/utils/format";
import { STEP_FIELDS, builderSchema, maxSpend, spendDays } from "./schema";
import { AdGroupStep, AdsStep, CampaignStep, ReviewStep, capital, groupWord, reviewPasses } from "./Steps";
import styles from "./builder.module.css";

const STEPS = ["Campaign", "Ad group", "Ads", "Review & publish"];

const usDate = (d) =>
  `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;

const newAd = (n) => ({
  id: `ad-${Date.now()}-${n}`,
  name: `Ad ${n}`,
  format: "image",
  creativeId: "",
  primary: "",
  headline: "",
  description: "",
  cta: "Shop now",
  url: "https://",
  utm: "utm_source=paid&utm_medium=cpc",
});

/** Defaults for a new campaign, or a saved draft's values. Runs in the browser (dates). */
function initialValues(draft, accounts) {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 20);
  const first = accounts.find((a) => a.status === "connected") ?? accounts[0];
  const base = {
    name: "",
    platform: first?.platform ?? "",
    accountId: first?.accountId ?? "",
    objective: "sales",
    budgetType: "daily",
    budget: 100,
    start: usDate(start),
    end: usDate(end),
    groupName: "Main audience",
    locations: ["US"],
    ageMin: "18",
    ageMax: "65+",
    gender: "all",
    interests: [],
    excludeCustomers: true,
    placements: "auto",
    manualPlacements: [],
    schedule: "always",
    bid: "lowest",
    bidCap: null,
    ads: [newAd(1)],
  };
  if (!draft) return base;
  const account = accounts.find((a) => a.platform === draft.platform);
  return {
    ...base,
    ...(draft.form ?? {}),
    name: draft.form?.name ?? draft.name,
    platform: draft.platform,
    accountId: draft.form?.accountId ?? account?.accountId ?? "",
    objective: draft.objective ?? base.objective,
    budgetType: draft.budget?.type ?? base.budgetType,
    budget: draft.budget?.amount ?? base.budget,
  };
}

function MoneyCheck({ values, available, wallet, credit, agencyName }) {
  const max = maxSpend(values);
  const days = spendDays(values.start, values.end);
  const ok = max <= available;
  return (
    <section className={`bm_glass ${styles.section} ${styles.money}`} aria-labelledby="money-title" aria-live="polite">
      <h2 id="money-title" className={styles.sectionTitle}>
        Money check
      </h2>
      <dl className={styles.facts}>
        <div>
          <dt>Wallet</dt>
          <dd className="bm_tabular">{formatMoney(wallet)}</dd>
        </div>
        <div>
          <dt>Credit available</dt>
          <dd className="bm_tabular">{formatMoney(credit)}</dd>
        </div>
        <div className={styles.factTotal}>
          <dt>You can spend</dt>
          <dd className="bm_tabular">{formatMoney(available)}</dd>
        </div>
      </dl>
      <div className={styles.moneyMax}>
        <span className={styles.muted}>
          {values.budgetType === "lifetime"
            ? "Most this campaign can spend"
            : values.end
              ? `Most it can spend in ${days} days`
              : "Most it can spend per 30 days"}
        </span>
        <strong className="bm_tabular">{formatMoney(max)}</strong>
        <span
          className={styles.track}
          role="meter"
          aria-label="Share of your funds"
          aria-valuenow={Math.min(100, Math.round((max / available) * 100))}
          aria-valuemin={0}
          aria-valuemax={100}
          data-over={!ok || undefined}
        >
          <span style={{ width: `${Math.min(100, (max / available) * 100)}%` }} />
        </span>
      </div>
      <p className={styles.moneyState} data-ok={ok || undefined}>
        {ok ? <IconCheck size={14} aria-hidden /> : null}
        {ok
          ? "Within your funds"
          : `${formatMoney(max - available)} more than you have — lower the budget or request funds from ${agencyName}`}
      </p>
      <p className={styles.muted}>Ads stop if the card&apos;s monthly limit is reached.</p>
    </section>
  );
}

function Audience({ values }) {
  const { low, high } = estimateAudience(values);
  return (
    <section className={`bm_glass ${styles.section}`} aria-labelledby="audience-title" aria-live="polite">
      <h2 id="audience-title" className={styles.sectionTitle}>
        Estimated audience
      </h2>
      <p className={`bm_tabular ${styles.audience}`}>
        {low ? `${compactPeople(low)} – ${compactPeople(high)}` : "Add a location"}
      </p>
      <p className={styles.muted}>
        A rough estimate. {platformById(values.platform)?.label} shows the real reach after publishing.
      </p>
    </section>
  );
}

export default function Builder({
  accounts,
  cards,
  creatives,
  existing,
  wallet,
  credit,
  agencyName,
  isAdmin,
  approvalLimit,
}) {
  const ready = useClientReady();
  if (!ready) return <div className={styles.skeleton} aria-busy="true" />;
  return (
    <BuilderForm
      accounts={accounts}
      cards={cards}
      creatives={creatives}
      existing={existing}
      wallet={wallet}
      credit={credit}
      agencyName={agencyName}
      isAdmin={isAdmin}
      approvalLimit={approvalLimit}
    />
  );
}

function BuilderForm({ accounts, cards, creatives, existing, wallet, credit, agencyName, isAdmin, approvalLimit }) {
  const router = useRouter();
  const params = useSearchParams();
  const built = useBuiltCampaigns((s) => s.built);
  const save = useBuiltCampaigns((s) => s.save);
  const draftId = params.get("draft");
  const draft = useMemo(
    () => built.find((c) => c.id === draftId) ?? existing.find((c) => c.id === draftId),
    [built, existing, draftId],
  );
  const available = wallet + credit;
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [id] = useState(() => draft?.id ?? `new-${Date.now()}`);

  const form = useForm({
    resolver: zodResolver(builderSchema(available)),
    defaultValues: initialValues(draft, accounts),
    mode: "onTouched",
  });
  const values = useWatch({ control: form.control });
  const max = maxSpend(values);
  const word = groupWord(values.platform);
  const steps = STEPS.map((s, i) => (i === 1 ? capital(word) : s));

  function record(status) {
    const v = form.getValues();
    const campaign = {
      id,
      level: "campaign",
      name: v.name || "Untitled campaign",
      platform: v.platform,
      objective: v.objective,
      status,
      budget: { type: v.budgetType, amount: v.budget ?? 0 },
      spend: 0,
      results: 0,
      revenue: 0,
      cpa: null,
      roas: null,
      form: v,
      children: [
        {
          id: `${id}-g`,
          level: "group",
          name: v.groupName,
          status,
          budget: null,
          spend: 0,
          results: 0,
          revenue: 0,
          cpa: null,
          roas: null,
          children: v.ads.map((a) => ({
            id: `${id}-${a.id}`,
            level: "ad",
            name: a.name,
            status,
            spend: 0,
            results: 0,
            revenue: 0,
            cpa: null,
            roas: null,
          })),
        },
      ],
    };
    save(campaign);
    return campaign;
  }

  async function next() {
    if (step < 3) {
      const ok = await form.trigger(STEP_FIELDS[step], { shouldFocus: true });
      if (!ok) return;
      setDone((s) => new Set(s).add(step));
      setStep(step + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    const ok = await form.trigger();
    if (!ok) return toast.error("Some steps need fixing first");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700)); // BE-5: create on the platform + submit for review
    record("in_review");
    toast.success(`Sent to ${platformById(values.platform)?.label}`, {
      description: "It goes live after the platform's ad review — usually within a day.",
    });
    router.push("/client/ads/campaigns");
  }

  function saveDraft(exit) {
    record("draft");
    toast.success("Draft saved");
    if (exit) router.push("/client/ads/campaigns");
  }

  const canPublish = reviewPasses({ values: form.getValues(), accounts, cards, creatives, available, max });

  return (
    <div className={styles.page}>
      <header className={`bm_glass ${styles.top}`}>
        <label className={styles.nameField}>
          <span className="bm_sr_only">Campaign name</span>
          <input {...form.register("name")} placeholder="Name your campaign" className={styles.nameInput} />
        </label>
        {form.formState.errors.name && <span className={styles.error}>{form.formState.errors.name.message}</span>}
        <span className={styles.muted}>
          {platformById(values.platform)?.label} · step {step + 1} of 4
        </span>
        <Button variant="secondary" size="sm" onClick={() => saveDraft(true)}>
          Save &amp; exit
        </Button>
      </header>

      <div className={styles.layout} data-wide={step === 2 || undefined}>
        <nav className={`bm_glass ${styles.steps}`} aria-label="Builder steps">
          <ol>
            {steps.map((s, i) => {
              const state = i === step ? "current" : done.has(i) ? "done" : "upcoming";
              return (
                <li key={s} data-state={state}>
                  <button
                    type="button"
                    className={styles.stepButton}
                    aria-current={i === step ? "step" : undefined}
                    disabled={state === "upcoming"}
                    onClick={() => setStep(i)}
                  >
                    <span className={styles.stepMark} aria-hidden>
                      {state === "done" ? <IconCheck size={14} strokeWidth={3} /> : i + 1}
                    </span>
                    {s}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={styles.main}>
          {step === 0 && <CampaignStep form={form} accounts={accounts} />}
          {step === 1 && <AdGroupStep form={form} />}
          {step === 2 && <AdsStep form={form} creatives={creatives} newAd={newAd} />}
          {step === 3 && (
            <ReviewStep
              values={form.getValues()}
              accounts={accounts}
              cards={cards}
              creatives={creatives}
              available={available}
              max={max}
              isAdmin={isAdmin}
              approvalLimit={approvalLimit}
              goTo={setStep}
            />
          )}
        </div>

        {step !== 2 && (
          <aside className={styles.side}>
            <MoneyCheck values={values} available={available} wallet={wallet} credit={credit} agencyName={agencyName} />
            {step === 1 && <Audience values={values} />}
          </aside>
        )}
      </div>

      <footer className={`bm_glass ${styles.footer}`}>
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <div className={styles.footerEnd}>
          <Button variant="ghost" onClick={() => saveDraft(false)}>
            Save draft
          </Button>
          <Button
            onClick={next}
            loading={busy}
            disabled={step === 3 && !canPublish}
            iconRight={step < 3 ? <IconChevronRight size={16} /> : undefined}
          >
            {step < 3
              ? `Continue to ${steps[step + 1].toLowerCase()}`
              : !isAdmin && max > approvalLimit
                ? "Request approval"
                : `Publish to ${platformById(values.platform)?.label}`}
          </Button>
        </div>
      </footer>
      {step === 3 && (
        <p className={styles.footNote}>
          {platformById(values.platform)?.label} reviews ads before they run — usually within a day. You&apos;re charged
          only when they deliver.
        </p>
      )}
    </div>
  );
}
