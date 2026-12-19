"use client";

import { useState } from "react";
import { toast } from "sonner";
import Panel from "@/components/data/Panel/Panel";
import Button from "@/components/ui/Button/Button";
import Callout from "@/components/ui/Callout/Callout";
import { IconCheck } from "@/components/icons";
import { useClientReady } from "@/lib/hooks/useClientReady";
import { useTheme } from "@/lib/stores/theme";
import {
  DEFAULT_THEME,
  PRESETS,
  THEME_TOKENS,
  buttonContrast,
  checkTheme,
  isHex,
  normalizeHex,
} from "@/lib/theme/theme";
import LogoField from "./LogoField";
import ThemePreview from "./ThemePreview";
import styles from "./branding.module.css";

const same = (a, b) => THEME_TOKENS.every(({ key }) => a[key]?.toLowerCase() === b[key]?.toLowerCase());

function ColorRow({ token, value, onChange, note }) {
  const id = `color-${token.key}`;
  const valid = isHex(value);
  return (
    <div className={styles.colorRow} data-invalid={!valid || undefined}>
      <input
        type="color"
        className={styles.swatch}
        value={valid ? value : "#000000"}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`${token.label} color picker`}
      />
      <span className={styles.colorText}>
        <label htmlFor={id} className={styles.colorLabel}>
          {token.label}
        </label>
        <span className={styles.colorHint}>{note ?? token.hint}</span>
      </span>
      <span className={styles.hexBox}>
        <input
          placeholder="#0B5FFF"
          id={id}
          className={`bm_tabular ${styles.hexInput}`}
          value={value}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={!valid || undefined}
          aria-describedby={valid ? undefined : `${id}-error`}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onChange(normalizeHex(e.target.value) ?? e.target.value)}
        />
      </span>
      {!valid && (
        <span id={`${id}-error`} className={styles.hexError} role="alert">
          Use a 6-digit hex color, like #0075FF
        </span>
      )}
    </div>
  );
}

function Editor() {
  const saved = useTheme((s) => s.colors);
  const savedLogos = useTheme((s) => s.logos);
  const save = useTheme((s) => s.save);
  const [colors, setColors] = useState(saved);
  const [logos, setLogos] = useState(savedLogos);

  const allValid = THEME_TOKENS.every(({ key }) => isHex(colors[key]));
  const issues = checkTheme(colors);
  const blocking = !allValid || issues.some((i) => i.level === "error");
  const dirty = !same(colors, saved) || logos.dark !== savedLogos.dark || logos.light !== savedLogos.light;
  const preset = PRESETS.find((p) => same(p.colors, colors))?.id;
  const btn = buttonContrast(colors);

  function onSave() {
    save(colors, logos);
    toast.success("Branding saved", { description: "Everyone in the workspace sees the new look." });
  }

  return (
    <div className={styles.layout}>
      <Panel
        title="Workspace branding"
        description="Your logo and colors across the app. The glass style stays the same."
      >
        <div className={styles.sections}>
          <section aria-labelledby="logos-title" className={styles.section}>
            <h3 id="logos-title" className={styles.sectionLabel}>
              Logos
            </h3>
            <div className={styles.logos}>
              <LogoField
                title="Logo on dark"
                description="Shown in the sidebar. SVG or PNG with a transparent background, up to 512 KB."
                background="dark"
                value={logos.dark}
                onChange={(v) => setLogos((l) => ({ ...l, dark: v }))}
              />
              <LogoField
                title="Logo on light"
                description="For invoices and emails (coming later)."
                background="light"
                optional
                value={logos.light}
                onChange={(v) => setLogos((l) => ({ ...l, light: v }))}
              />
            </div>
          </section>

          <section aria-labelledby="presets-title" className={styles.section}>
            <div className={styles.sectionHead}>
              <h3 id="presets-title" className={styles.sectionLabel}>
                Color presets
              </h3>
              {!same(colors, DEFAULT_THEME) && (
                <button type="button" className={styles.textButton} onClick={() => setColors(DEFAULT_THEME)}>
                  Back to default
                </button>
              )}
            </div>
            <div className={styles.presets}>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.preset}
                  aria-pressed={preset === p.id}
                  onClick={() => setColors(p.colors)}
                >
                  <span className={styles.presetDots} aria-hidden>
                    <span style={{ background: p.colors.brand }} />
                    <span style={{ background: p.colors.surface }} />
                  </span>
                  {p.label}
                  {p.id === "ocean" && <span className={styles.presetTag}>Default</span>}
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="colors-title" className={styles.section}>
            <h3 id="colors-title" className={styles.sectionLabel}>
              Colors
            </h3>
            <div className={styles.colors}>
              {THEME_TOKENS.map((t) => (
                <ColorRow
                  key={t.key}
                  token={t}
                  value={colors[t.key]}
                  onChange={(v) => setColors((c) => ({ ...c, [t.key]: v }))}
                  note={t.key === "brand" && btn ? `${t.hint} · white text ${btn.toFixed(1)}:1` : undefined}
                />
              ))}
            </div>
          </section>

          <div aria-live="polite">
            {allValid && issues.length > 0 ? (
              <Callout tone="warning">
                <strong>Text would be hard to read.</strong> {issues.map((i) => i.message).join(" ")} Pick a lighter
                text color or a darker background to save.
              </Callout>
            ) : allValid ? (
              <p className={styles.pass}>
                <IconCheck size={16} /> All text meets WCAG AA contrast on cards, sidebar and background.
              </p>
            ) : null}
          </div>
        </div>

        <footer className={styles.footer}>
          <Button
            variant="secondary"
            disabled={same(colors, DEFAULT_THEME) && !logos.dark && !logos.light}
            onClick={() => {
              setColors(DEFAULT_THEME);
              setLogos({ dark: null, light: null });
            }}
          >
            Reset to default
          </Button>
          <div className={styles.footerEnd}>
            {dirty && (
              <Button
                variant="ghost"
                onClick={() => {
                  setColors(saved);
                  setLogos(savedLogos);
                }}
              >
                Discard
              </Button>
            )}
            <Button icon={<IconCheck size={16} />} disabled={!dirty || blocking} onClick={onSave}>
              Save changes
            </Button>
          </div>
        </footer>
      </Panel>

      <aside className={styles.previewCol} aria-labelledby="preview-title">
        <div className={styles.previewHead}>
          <h2 id="preview-title" className={styles.previewTitle}>
            Live preview
          </h2>
          <span className={styles.previewState}>{dirty ? "Unsaved changes" : "Saved"}</span>
        </div>
        <ThemePreview colors={allValid ? colors : saved} logo={logos.dark} />
        <p className={styles.previewNote}>
          Blur, transparency, corners and spacing are fixed so every theme keeps the glass look.
        </p>
      </aside>
    </div>
  );
}

export default function BrandingEditor() {
  // The saved theme lives in this browser (demo), so wait for it before
  // filling the form — otherwise the defaults would flash, then jump.
  const ready = useClientReady();
  return ready ? <Editor /> : <div className={styles.skeleton} aria-busy="true" />;
}
