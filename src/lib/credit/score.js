/**
 * BizzScore bands (REBUILD_PLAN §0.2): 300–900, like CIBIL.
 * `multiple` × average monthly spend = suggested credit limit.
 * tone maps to Badge tones (the band is also always written out).
 */
export const SCORE_MIN = 300;
export const SCORE_MAX = 900;

export const SCORE_BANDS = [
  { min: 750, label: "Excellent", tone: "success", multiple: 1.5 },
  { min: 650, label: "Good", tone: "info", multiple: 1 },
  { min: 550, label: "Fair", tone: "warning", multiple: 0.5 },
  { min: SCORE_MIN, label: "Building", tone: "neutral", multiple: 0 },
];

export const scoreBand = (score) => SCORE_BANDS.find((b) => score >= b.min) ?? SCORE_BANDS.at(-1);
