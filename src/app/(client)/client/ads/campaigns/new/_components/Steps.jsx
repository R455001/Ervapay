"use client";

import PlatformLogo from "@/components/domain/ads/PlatformLogo";
import { useState } from "react";
import Link from "next/link";
import { Controller, useFieldArray, useWatch } from "react-hook-form";
import Button from "@/components/ui/Button/Button";
import Badge from "@/components/ui/Badge/Badge";
import Field from "@/components/ui/Field/Field";
import TextInput from "@/components/ui/TextInput/TextInput";
import AmountInput from "@/components/ui/AmountInput/AmountInput";
import Select from "@/components/ui/Select/Select";
import SegmentedControl from "@/components/ui/SegmentedControl/SegmentedControl";
import ChoiceCards from "@/components/ui/ChoiceCards/ChoiceCards";
import Checkbox from "@/components/ui/Checkbox/Checkbox";
import Switch from "@/components/ui/Switch/Switch";
import Callout from "@/components/ui/Callout/Callout";
import { IconCheck, IconClose, IconInfo, IconPlus } from "@/components/icons";
import { AD_PLATFORMS, platformById } from "@/lib/ads/platforms";
import {
  AGES,
  CTAS,
  FORMATS,
  INTERESTS,
  LOCATIONS,
  PLACEMENTS,
  TEXT_LIMITS,
  checkCreative,
  ratioOf,
} from "@/lib/ads/specs";
import { AD_GROUP_NAME, OBJECTIVES } from "@/lib/dev/demo-ads";
import { maskDate } from "@/lib/utils/masks";
import { formatMoney } from "@/lib/utils/format";
import styles from "./builder.module.css";

const err = (errors, path) => path.split(".").reduce((e, k) => e?.[k], errors)?.message;

/** Example copy for the ad text fields. */
const AD_PLACEHOLDERS = {
  primary: "Gear up for winter — 30% off jackets this week only.",
  headline: "Winter sale: 30% off",
  description: "Free shipping over $50",
};

export const groupWord = (platform) => AD_GROUP_NAME[platform] ?? "ad group";
export const capital = (s) => s[0].toUpperCase() + s.slice(1);

function Section({ title, description, children }) {
  return (
    <section className={`bm_glass ${styles.section}`}>
      <header className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {description && <p className={styles.muted}>{description}</p>}
      </header>
      {children}
    </section>
  );
}

function Counter({ value = "", limit }) {
  const n = value.length;
  return (
    <span className={`bm_tabular ${styles.counter}`} data-over={n > limit.show || undefined}>
      {n} / {limit.show}
    </span>
  );
}

// ---------- Step 1: campaign ----------
export function CampaignStep({ form, accounts }) {
  const { control, setValue, formState } = form;
  const { errors } = formState;
  const [platform, budgetType] = useWatch({ control, name: ["platform", "budgetType"] });
  const platformAccounts = accounts.filter((a) => a.platform === platform);

  return (
    <>
      <Section title="Platform" description="Where this campaign runs. Connect more platforms on Ad accounts.">
        <div className={styles.platforms} role="radiogroup" aria-label="Platform">
          {AD_PLATFORMS.map((p) => {
            const linked = accounts.some((a) => a.platform === p.id);
            const on = platform === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!linked}
                className={styles.platform}
                onClick={() => {
                  setValue("platform", p.id, { shouldValidate: true, shouldDirty: true });
                  const first = accounts.find((a) => a.platform === p.id);
                  setValue("accountId", first?.accountId ?? "", { shouldDirty: true });
                }}
              >
                <PlatformLogo id={p.id} size={36} />
                <span className={styles.stack}>
                  <strong>{p.label}</strong>
                  <span className={styles.muted}>{linked ? p.blurb : "Not connected"}</span>
                </span>
                {on && <IconCheck size={16} className={styles.check} aria-hidden />}
              </button>
            );
          })}
        </div>
        {err(errors, "platform") && <p className={styles.error}>{err(errors, "platform")}</p>}
        <p className={styles.muted}>
          Missing one?{" "}
          <Link href="/client/ads/accounts" className={styles.link}>
            Connect an ad account
          </Link>
        </p>
      </Section>

      <Section title="Ad account">
        <Field label="Ad account" error={err(errors, "accountId")}>
          {(a11y) => (
            <Controller
              control={control}
              name="accountId"
              render={({ field }) => (
                <Select
                  {...a11y}
                  block
                  label="Ad account"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Choose an ad account"
                  options={platformAccounts.map((a) => ({
                    value: a.accountId,
                    label: `${a.name} · paid by •••• ${a.card}${a.status === "needs_login" ? " · needs re-login" : ""}`,
                  }))}
                />
              )}
            />
          )}
        </Field>
      </Section>

      <Section title="Objective" description="What you want people to do. The platform optimizes delivery for it.">
        <Controller
          control={control}
          name="objective"
          render={({ field }) => (
            <ChoiceCards
              label="Objective"
              layout="grid"
              value={field.value}
              onChange={field.onChange}
              options={OBJECTIVES.map((o) => ({ value: o.id, label: o.label, detail: o.text }))}
            />
          )}
        />
      </Section>

      <Section title="Budget and schedule">
        <Controller
          control={control}
          name="budgetType"
          render={({ field }) => (
            <SegmentedControl
              label="Budget type"
              value={field.value}
              onChange={(v) => v && field.onChange(v)}
              options={[
                { value: "daily", label: "Daily budget" },
                { value: "lifetime", label: "Lifetime budget" },
              ]}
            />
          )}
        />
        <Field label={budgetType === "daily" ? "Budget per day" : "Total budget"} error={err(errors, "budget")}>
          {(a11y) => (
            <Controller
              control={control}
              name="budget"
              render={({ field }) => (
                <AmountInput
                  {...a11y}
                  ref={field.ref}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </Field>
        <div className={styles.row2}>
          {["start", "end"].map((name) => (
            <Field
              key={name}
              label={name === "start" ? "Start date" : budgetType === "daily" ? "End date (optional)" : "End date"}
              hint={name === "end" && budgetType === "daily" ? "Leave empty to run until you pause it" : undefined}
              error={err(errors, name)}
            >
              {(a11y) => (
                <Controller
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <TextInput
                      {...a11y}
                      ref={field.ref}
                      value={field.value}
                      onBlur={field.onBlur}
                      onChange={(e) => field.onChange(maskDate(e.target.value))}
                      placeholder="MM/DD/YYYY"
                      inputMode="numeric"
                    />
                  )}
                />
              )}
            </Field>
          ))}
        </div>
      </Section>
    </>
  );
}

// ---------- Step 2: ad group ----------
export function AdGroupStep({ form }) {
  const { register, control, setValue, formState } = form;
  const { errors } = formState;
  const v = useWatch({ control });
  const word = groupWord(v.platform);
  const toggleIn = (name, id) =>
    setValue(name, v[name].includes(id) ? v[name].filter((x) => x !== id) : [...v[name], id], {
      shouldValidate: true,
      shouldDirty: true,
    });

  return (
    <>
      <Section title={`${capital(word)} name`}>
        <Field label={`${capital(word)} name`} error={err(errors, "groupName")}>
          {(a11y) => <TextInput placeholder={`e.g. US · 25–44 · Outdoor fans`} {...a11y} {...register("groupName")} />}
        </Field>
      </Section>

      <Section title="Audience" description="Who sees your ads.">
        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Locations</legend>
          <div className={styles.chips}>
            {LOCATIONS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={styles.chip}
                aria-pressed={v.locations.includes(l.id)}
                onClick={() => toggleIn("locations", l.id)}
              >
                {v.locations.includes(l.id) ? <IconCheck size={12} aria-hidden /> : <IconPlus size={12} aria-hidden />}
                {l.label}
              </button>
            ))}
          </div>
          {err(errors, "locations") && <p className={styles.error}>{err(errors, "locations")}</p>}
        </fieldset>

        <div className={styles.row2}>
          {[
            ["ageMin", "Age from"],
            ["ageMax", "Age to"],
          ].map(([name, label]) => (
            <Field key={name} label={label} error={err(errors, name)}>
              {(a11y) => (
                <Controller
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <Select
                      {...a11y}
                      block
                      label={label}
                      value={field.value}
                      onChange={(x) => {
                        field.onChange(x);
                        form.trigger(["ageMin", "ageMax"]);
                      }}
                      options={AGES.map((a) => ({ value: a, label: a }))}
                    />
                  )}
                />
              )}
            </Field>
          ))}
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Gender</legend>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <SegmentedControl
                label="Gender"
                value={field.value}
                onChange={(x) => x && field.onChange(x)}
                options={[
                  { value: "all", label: "All" },
                  { value: "women", label: "Women" },
                  { value: "men", label: "Men" },
                ]}
              />
            )}
          />
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Interests (optional)</legend>
          <div className={styles.chips}>
            {INTERESTS.map((i) => (
              <button
                key={i.id}
                type="button"
                className={styles.chip}
                aria-pressed={v.interests.includes(i.id)}
                onClick={() => toggleIn("interests", i.id)}
              >
                {i.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className={styles.toggleRow}>
          <span className={styles.stack}>
            <label htmlFor="exclude-customers" className={styles.toggleTitle}>
              Exclude past customers
            </label>
            <span className={styles.muted}>People who bought in the last 30 days won&apos;t see these ads.</span>
          </span>
          <Controller
            control={control}
            name="excludeCustomers"
            render={({ field }) => <Switch id="exclude-customers" checked={field.value} onChange={field.onChange} />}
          />
        </div>
      </Section>

      <Section title="Placements" description="Where the ads appear.">
        <Controller
          control={control}
          name="placements"
          render={({ field }) => (
            <ChoiceCards
              label="Placements"
              value={field.value}
              onChange={field.onChange}
              options={[
                {
                  value: "auto",
                  label: "Automatic",
                  detail: `${platformById(v.platform)?.label} picks where your ads do best`,
                },
                { value: "manual", label: "Choose placements", detail: "Pick them yourself" },
              ]}
            />
          )}
        />
        {v.placements === "manual" && (
          <div className={styles.checks}>
            {(PLACEMENTS[v.platform] ?? []).map((pl) => (
              <Checkbox
                key={pl}
                checked={v.manualPlacements.includes(pl)}
                onChange={() => toggleIn("manualPlacements", pl)}
              >
                {pl}
              </Checkbox>
            ))}
            {err(errors, "manualPlacements") && <p className={styles.error}>{err(errors, "manualPlacements")}</p>}
          </div>
        )}
      </Section>

      <Section title="Schedule and bidding">
        <Controller
          control={control}
          name="schedule"
          render={({ field }) => (
            <ChoiceCards
              label="Schedule"
              layout="grid"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "always", label: "Run all the time", detail: "Ads show 24/7" },
                { value: "hours", label: "Business hours", detail: "8 AM – 8 PM in each viewer's time zone" },
              ]}
            />
          )}
        />
        <div className={styles.row2}>
          <Field label="Bid strategy">
            {(a11y) => (
              <Controller
                control={control}
                name="bid"
                render={({ field }) => (
                  <Select
                    {...a11y}
                    block
                    label="Bid strategy"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "lowest", label: "Lowest cost" },
                      { value: "cap", label: "Cost cap" },
                    ]}
                  />
                )}
              />
            )}
          </Field>
          {v.bid === "cap" && (
            <Field label="Cost cap per result" error={err(errors, "bidCap")}>
              {(a11y) => (
                <Controller
                  control={control}
                  name="bidCap"
                  render={({ field }) => (
                    <AmountInput {...a11y} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                  )}
                />
              )}
            </Field>
          )}
        </div>
      </Section>
    </>
  );
}

// ---------- Step 3: ads ----------
export function AdPreview({ ad, creative, view, brand }) {
  return (
    <div className={styles.phone} data-view={view} aria-label="Ad preview" role="img">
      <div className={styles.phoneTop}>
        <span className={styles.avatar}>NW</span>
        <span className={styles.stack}>
          <strong>{brand}</strong>
          <span className={styles.muted}>Sponsored</span>
        </span>
      </div>
      {view === "feed" && ad.primary && <p className={styles.phoneText}>{ad.primary}</p>}
      <div
        className={styles.media}
        data-tone={creative?.tone ?? 0}
        style={{ aspectRatio: creative ? `${creative.w} / ${creative.h}` : "1 / 1" }}
      >
        {creative ? (
          <span className={styles.mediaLabel}>
            {creative.type === "video" ? `▶ ${creative.duration}s` : ratioOf(creative.w, creative.h)}
          </span>
        ) : (
          <span className={styles.mediaLabel}>Pick a creative</span>
        )}
      </div>
      <div className={styles.phoneCta}>
        <span className={styles.stack}>
          <strong className="bm_truncate">{ad.headline || "Your headline"}</strong>
          {ad.description && <span className={`bm_truncate ${styles.muted}`}>{ad.description}</span>}
        </span>
        <span className={styles.ctaButton}>{ad.cta}</span>
      </div>
    </div>
  );
}

export function AdsStep({ form, creatives, newAd }) {
  const { register, control, formState } = form;
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({ control, name: "ads" });
  const [index, setIndex] = useState(0);
  const [view, setView] = useState("feed");
  const ads = useWatch({ control, name: "ads" });
  const ad = ads[index] ?? ads[0];
  const i = ads[index] ? index : 0;
  const creative = creatives.find((c) => c.id === ad?.creativeId);
  const pool = creatives.filter((c) => (ad?.format === "video" ? c.type === "video" : c.type === "image"));
  const path = (k) => `ads.${i}.${k}`;

  return (
    <div className={styles.adsLayout}>
      <section className={`bm_glass ${styles.section} ${styles.adList}`} aria-label="Ads in this ad group">
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            Ads <Badge>{fields.length}</Badge>
          </h2>
          <span className={styles.muted}>Add a few versions — the platform shows the one that works best.</span>
        </header>
        <ul className={styles.adItems}>
          {fields.map((f, n) => (
            <li key={f.id}>
              <button type="button" className={styles.adItem} aria-pressed={n === i} onClick={() => setIndex(n)}>
                <span className="bm_truncate">{ads[n]?.name || `Ad ${n + 1}`}</span>
                {err(errors, `ads.${n}`) || Object.keys(errors.ads?.[n] ?? {}).length ? (
                  <Badge tone="danger">Fix</Badge>
                ) : null}
              </button>
            </li>
          ))}
          <li>
            <Button
              variant="secondary"
              size="sm"
              icon={<IconPlus size={14} />}
              onClick={() => {
                append(newAd(fields.length + 1));
                setIndex(fields.length);
              }}
            >
              Add ad
            </Button>
          </li>
        </ul>
        {fields.length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            icon={<IconClose size={14} />}
            onClick={() => {
              remove(i);
              setIndex(0);
            }}
          >
            Remove this ad
          </Button>
        )}
      </section>

      <section className={`bm_glass ${styles.section}`} aria-label="Ad details" key={fields[i]?.id}>
        <Field label="Ad name" error={err(errors, path("name"))}>
          {(a11y) => <TextInput placeholder="e.g. Winter sale · Video 1" {...a11y} {...register(path("name"))} />}
        </Field>
        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Format</legend>
          <Controller
            control={control}
            name={path("format")}
            render={({ field }) => (
              <SegmentedControl
                label="Ad format"
                value={field.value}
                onChange={(x) => {
                  if (!x) return;
                  field.onChange(x);
                  form.setValue(path("creativeId"), "");
                }}
                options={FORMATS.map((f) => ({ value: f.id, label: f.label }))}
              />
            )}
          />
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Creative</legend>
          <Controller
            control={control}
            name={path("creativeId")}
            render={({ field }) => (
              <div className={styles.creatives} role="radiogroup" aria-label="Creative">
                {pool.map((c) => {
                  const check = checkCreative(c, view);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={field.value === c.id}
                      className={styles.creative}
                      onClick={() => field.onChange(c.id)}
                    >
                      <span className={styles.thumb} data-tone={c.tone} aria-hidden />
                      <span className={`bm_truncate ${styles.creativeName}`}>{c.name}</span>
                      <span className={styles.spec} data-ok={check.ok || undefined}>
                        {check.ok ? <IconCheck size={12} aria-hidden /> : <IconInfo size={12} aria-hidden />}
                        {ratioOf(c.w, c.h)} · {c.w}×{c.h}
                      </span>
                      {check.warning && <span className={styles.specWarn}>{check.warning}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          />
          {err(errors, path("creativeId")) && <p className={styles.error}>{err(errors, path("creativeId"))}</p>}
          <Link href="/client/ads/creatives" className={styles.link}>
            Open the creative library
          </Link>
        </fieldset>

        {[
          ["primary", "Primary text", TEXT_LIMITS.primary],
          ["headline", "Headline", TEXT_LIMITS.headline],
          ["description", "Description (optional)", TEXT_LIMITS.description],
        ].map(([k, label, limit]) => (
          <Field key={k} label={label} aside={<Counter value={ad?.[k]} limit={limit} />} error={err(errors, path(k))}>
            {(a11y) => <TextInput placeholder={AD_PLACEHOLDERS[k]} {...a11y} {...register(path(k))} />}
          </Field>
        ))}
        {(ad?.headline?.length ?? 0) > TEXT_LIMITS.headline.show && (
          <Callout tone="warning">
            Headlines over {TEXT_LIMITS.headline.show} characters may be cut off on phones.
          </Callout>
        )}
        <div className={styles.row2}>
          <Field label="Call to action">
            {(a11y) => (
              <Controller
                control={control}
                name={path("cta")}
                render={({ field }) => (
                  <Select
                    {...a11y}
                    block
                    label="Call to action"
                    value={field.value}
                    onChange={field.onChange}
                    options={CTAS.map((c) => ({ value: c, label: c }))}
                  />
                )}
              />
            )}
          </Field>
          <Field label="Website URL" error={err(errors, path("url"))}>
            {(a11y) => <TextInput {...a11y} {...register(path("url"))} type="url" placeholder="https://" />}
          </Field>
        </div>
        <details className={styles.details}>
          <summary>Tracking (UTM parameters)</summary>
          <Field
            label="UTM parameters"
            hint="Added to the website URL so your analytics can see where visits came from."
          >
            {(a11y) => (
              <TextInput placeholder="utm_source=meta&utm_campaign=winter_sale" {...a11y} {...register(path("utm"))} />
            )}
          </Field>
        </details>
      </section>

      <aside className={`bm_glass ${styles.section} ${styles.previewCol}`} aria-label="Preview">
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Preview</h2>
          <SegmentedControl
            label="Preview placement"
            value={view}
            onChange={(x) => x && setView(x)}
            options={[
              { value: "feed", label: "Feed" },
              { value: "stories", label: "Stories" },
            ]}
          />
        </header>
        {ad && <AdPreview ad={ad} creative={creative} view={view} brand="Northwind Outdoor" />}
        {creative && (
          <p className={styles.muted}>
            {checkCreative(creative, view).ok
              ? `Fits ${view === "feed" ? "feeds" : "Stories"}.`
              : checkCreative(creative, view).warning}
          </p>
        )}
      </aside>
    </div>
  );
}

// ---------- Step 4: review ----------
export function ReviewStep({ values, accounts, cards, creatives, available, max, isAdmin, approvalLimit, goTo }) {
  const account = accounts.find((a) => a.accountId === values.accountId);
  const card = cards.find((c) => c.last4 === account?.card);
  const objective = OBJECTIVES.find((o) => o.id === values.objective);
  const word = groupWord(values.platform);
  const longHeadline = values.ads.find((a) => a.headline.length > TEXT_LIMITS.headline.show);
  const badSpec = values.ads.find((a) => {
    const c = creatives.find((x) => x.id === a.creativeId);
    return c && !checkCreative(c, "feed").ok && !checkCreative(c, "stories").ok;
  });

  const checks = [
    {
      ok: account?.status === "connected",
      title: "Ad account connected",
      text: account?.status === "connected" ? account.name : "Reconnect this account on Ad accounts first.",
    },
    {
      ok: card?.status === "active",
      title: "Payment card active",
      text: card
        ? `${card.nickname} •••• ${card.last4} · ${formatMoney(card.limit - card.spent, { decimals: 0 })} left this month`
        : "No card on this ad account.",
    },
    {
      ok: max <= available,
      title: "Budget within your funds",
      text: `Up to ${formatMoney(max)} of ${formatMoney(available)} available.`,
    },
    {
      ok: !badSpec,
      title: "Creatives fit the placements",
      text: badSpec
        ? `“${badSpec.name}” doesn't fit feeds or Stories.`
        : "Every creative has a size the platform accepts.",
    },
  ];
  const advisories = longHeadline
    ? [`“${longHeadline.name}”: headline over ${TEXT_LIMITS.headline.show} characters may be cut off on phones.`]
    : [];
  const needsApproval = !isAdmin && max > approvalLimit;

  return (
    <>
      {needsApproval ? (
        <Callout tone="warning">
          This campaign can spend more than {formatMoney(approvalLimit, { decimals: 0 })}, so an admin on your team
          approves it before it goes to {platformById(values.platform)?.label}.
        </Callout>
      ) : (
        max > approvalLimit && <Callout>You&apos;re an admin, so this goes out without a separate approval.</Callout>
      )}

      <div className={styles.summaryGrid}>
        <section className={`bm_glass ${styles.section}`}>
          <header className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Campaign</h2>
            <button type="button" className={styles.link} onClick={() => goTo(0)}>
              Edit <span className="bm_sr_only">campaign</span>
            </button>
          </header>
          <dl className={styles.facts}>
            <div>
              <dt>Platform</dt>
              <dd>{platformById(values.platform)?.label}</dd>
            </div>
            <div>
              <dt>Account</dt>
              <dd>{account?.name}</dd>
            </div>
            <div>
              <dt>Objective</dt>
              <dd>{objective?.label}</dd>
            </div>
            <div>
              <dt>Budget</dt>
              <dd className="bm_tabular">
                {formatMoney(values.budget)}
                {values.budgetType === "daily" ? "/day" : " total"}
              </dd>
            </div>
            <div>
              <dt>Dates</dt>
              <dd className="bm_tabular">
                {values.start} – {values.end || "no end"}
              </dd>
            </div>
          </dl>
        </section>
        <section className={`bm_glass ${styles.section}`}>
          <header className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>{capital(word)}</h2>
            <button type="button" className={styles.link} onClick={() => goTo(1)}>
              Edit <span className="bm_sr_only">{word}</span>
            </button>
          </header>
          <dl className={styles.facts}>
            <div>
              <dt>Name</dt>
              <dd>{values.groupName}</dd>
            </div>
            <div>
              <dt>Locations</dt>
              <dd>{values.locations.join(", ")}</dd>
            </div>
            <div>
              <dt>Ages</dt>
              <dd>
                {values.ageMin}–{values.ageMax}
              </dd>
            </div>
            <div>
              <dt>Placements</dt>
              <dd>{values.placements === "auto" ? "Automatic" : values.manualPlacements.join(", ")}</dd>
            </div>
          </dl>
        </section>
        <section className={`bm_glass ${styles.section}`}>
          <header className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Ads ({values.ads.length})</h2>
            <button type="button" className={styles.link} onClick={() => goTo(2)}>
              Edit <span className="bm_sr_only">ads</span>
            </button>
          </header>
          <ul className={styles.adSummary}>
            {values.ads.map((a) => {
              const c = creatives.find((x) => x.id === a.creativeId);
              return (
                <li key={a.id}>
                  <span className={styles.thumbSm} data-tone={c?.tone ?? 0} aria-hidden />
                  <span className={styles.stack}>
                    <strong className="bm_truncate">{a.name}</strong>
                    <span className={styles.muted}>
                      {a.cta} · {c ? ratioOf(c.w, c.h) : "no creative"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className={`bm_glass ${styles.section}`} aria-labelledby="checks-title">
        <header className={styles.sectionHead}>
          <h2 id="checks-title" className={styles.sectionTitle}>
            Before you publish
          </h2>
          <Badge tone={checks.every((c) => c.ok) ? "success" : "danger"}>
            {checks.filter((c) => c.ok).length} of {checks.length} passed
          </Badge>
        </header>
        <ul className={styles.checkList}>
          {checks.map((c) => (
            <li key={c.title} data-ok={c.ok || undefined}>
              <span className={styles.checkIcon} aria-hidden>
                {c.ok ? <IconCheck size={14} /> : <IconClose size={14} />}
              </span>
              <span className={styles.stack}>
                <strong>{c.title}</strong>
                <span className={styles.muted}>{c.text}</span>
              </span>
              <span className="bm_sr_only">{c.ok ? "Passed" : "Needs fixing"}</span>
            </li>
          ))}
          {advisories.map((a) => (
            <li key={a} data-advisory>
              <span className={styles.checkIcon} aria-hidden>
                <IconInfo size={14} />
              </span>
              <span className={styles.stack}>
                <strong>Advice</strong>
                <span className={styles.muted}>{a}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export const reviewPasses = ({ values, accounts, cards, creatives, available, max }) => {
  const account = accounts.find((a) => a.accountId === values.accountId);
  const card = cards.find((c) => c.last4 === account?.card);
  const badSpec = values.ads.some((a) => {
    const c = creatives.find((x) => x.id === a.creativeId);
    return c && !checkCreative(c, "feed").ok && !checkCreative(c, "stories").ok;
  });
  return account?.status === "connected" && card?.status === "active" && max <= available && !badSpec;
};
