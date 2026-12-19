/**
 * White-label theme engine (REBUILD_PLAN §5.6). A business can change 7 base
 * colors; hover / border / glass shades are derived in CSS (tokens.css) so
 * the glass look stays. Fixed: blur, opacity, radius, spacing, font.
 */

/** localStorage key of the saved theme (lib/stores/theme.js). */
export const THEME_STORAGE_KEY = "bm-theme";

export const THEME_TOKENS = [
  { key: "brand", label: "Primary", hint: "Buttons, links, active items" },
  { key: "bg", label: "Background", hint: "Page base color" },
  { key: "glow", label: "Glow", hint: "Light behind the glass" },
  { key: "sidebar", label: "Sidebar", hint: "Navigation panel" },
  { key: "surface", label: "Card surface", hint: "Glass panels and dialogs" },
  { key: "text", label: "Text", hint: "Headings and numbers" },
  { key: "textMuted", label: "Muted text", hint: "Labels, dates, hints" },
];

/** CSS variable for a token key (textMuted → --text-muted). */
export const cssVar = (key) => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

export const DEFAULT_THEME = {
  brand: "#0075ff",
  bg: "#060b26",
  glow: "#0075ff",
  sidebar: "#060b26",
  surface: "#0b1437",
  text: "#ffffff",
  textMuted: "#a0aec0",
};

export const PRESETS = [
  { id: "ocean", label: "Ocean Blue", colors: DEFAULT_THEME },
  {
    id: "emerald",
    label: "Emerald",
    colors: {
      brand: "#0b8a5f",
      bg: "#03130e",
      glow: "#10b981",
      sidebar: "#03130e",
      surface: "#0a241b",
      text: "#ffffff",
      textMuted: "#9fbcb0",
    },
  },
  {
    id: "violet",
    label: "Violet",
    colors: {
      brand: "#7048e8",
      bg: "#0c0824",
      glow: "#7c4dff",
      sidebar: "#0c0824",
      surface: "#191240",
      text: "#ffffff",
      textMuted: "#b2aacd",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    colors: {
      brand: "#c9452c",
      bg: "#170a0a",
      glow: "#ff7a59",
      sidebar: "#170a0a",
      surface: "#2a1413",
      text: "#ffffff",
      textMuted: "#c9aca6",
    },
  },
  {
    id: "graphite",
    label: "Graphite",
    colors: {
      brand: "#3672d6",
      bg: "#0a0c10",
      glow: "#4b5568",
      sidebar: "#0a0c10",
      surface: "#171a21",
      text: "#ffffff",
      textMuted: "#a5abb8",
    },
  },
];

export const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v ?? "");

/** "#0075FF", "0075ff", "#07f" → "#0075ff"; anything else → null. */
export function normalizeHex(input) {
  let v = String(input ?? "")
    .trim()
    .toLowerCase();
  if (!v.startsWith("#")) v = `#${v}`;
  if (/^#[0-9a-f]{3}$/.test(v)) v = `#${[...v.slice(1)].map((c) => c + c).join("")}`;
  return isHex(v) ? v : null;
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Simple sRGB mix: `amount` of a over b. */
function mix(a, b, amount) {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x
    .map((c, i) => Math.round(c * amount + y[i] * (1 - amount)))
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;
}

// sRGB <-> OKLab, to mirror CSS `color-mix(in oklab, …)` exactly.
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToOklab(hex) {
  const [r, g, b] = rgb(hex).map((c) => toLinear(c / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToHex([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${lin
    .map((c) => Math.round(Math.min(1, Math.max(0, toGamma(c))) * 255))
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** color-mix(in oklab, a amount, b) */
function mixOklab(a, b, amount) {
  const [x, y] = [hexToOklab(a), hexToOklab(b)];
  return oklabToHex(x.map((v, i) => v * amount + y[i] * (1 - amount)));
}

/** The shades tokens.css derives from Primary (keep in step with it). */
export const brandFill = (brand) => mixOklab(brand, "#000000", 0.92);
export const brandInk = (brand) => mixOklab(brand, "#ffffff", 0.6);

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1–21. */
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/**
 * What a glass panel actually looks like: the surface at 64% over the page,
 * where the page is at its brightest (background + glow, see globals.css).
 */
export function glassColor(t) {
  const lit = mix(t.glow, t.bg, 0.42);
  return mix(t.surface, lit, 0.64);
}

const fmt = (r) => `${r.toFixed(1)}:1`;

/**
 * Contrast checks (WCAG AA). Errors block Save.
 * Returns [{ level: "error" | "warning", message, ratio }].
 */
export function checkTheme(t) {
  if (!THEME_TOKENS.every(({ key }) => isHex(t[key]))) return [];
  const glass = glassColor(t);
  const issues = [];
  const need = (fg, bg, min, level, what) => {
    const r = contrast(fg, bg);
    if (r < min) issues.push({ level, ratio: r, message: `${what} is ${fmt(r)} — needs at least ${min}:1.` });
  };
  need(t.text, glass, 4.5, "error", "Text on cards");
  need(t.textMuted, glass, 4.5, "error", "Muted text on cards");
  need(t.text, t.sidebar, 4.5, "error", "Text on the sidebar");
  need(t.textMuted, t.bg, 4.5, "error", "Muted text on the background");
  const button = contrast("#ffffff", t.brand);
  if (button < 3)
    issues.push({
      level: "error",
      ratio: button,
      message: `Button text on Primary is ${fmt(button)} — needs at least 3:1.`,
    });
  return issues;
}

/** White button label on the Primary fill — shown as a hint next to the Primary color. */
export const buttonContrast = (t) => (isHex(t.brand) ? contrast("#ffffff", brandFill(t.brand)) : null);

/** Inline style object that applies a theme to one element (live preview). */
export const themeStyle = (t) => Object.fromEntries(THEME_TOKENS.map(({ key }) => [cssVar(key), t[key]]));
