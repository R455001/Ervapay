/**
 * Input masks + validators for US business forms. Masks format as you type;
 * validators return an error message or null.
 */

const digits = (v = "") => v.replace(/\D/g, "");

/** 12-3456789 */
export const maskEin = (v) => {
  const d = digits(v).slice(0, 9);
  return d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d;
};
export const einError = (v) => (digits(v).length === 9 ? null : "EIN must be 9 digits, like 12-3456789");

/** (415) 890-2144 */
export const maskPhone = (v) => {
  const d = digits(v).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};
export const phoneError = (v) => (digits(v).length === 10 ? null : "Enter a 10-digit US phone number");

/** MM/DD/YYYY */
export const maskDate = (v) => {
  const d = digits(v).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

/** Parses MM/DD/YYYY → Date, or null if it isn't a real calendar date. */
export function parseUsDate(v) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v ?? "");
  if (!m) return null;
  const [month, day, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function pastDateError(v, { minYears = 0, label = "date" } = {}) {
  const date = parseUsDate(v);
  if (!date) return `Enter the ${label} as MM/DD/YYYY`;
  const now = new Date();
  if (date > now) return `The ${label} can't be in the future`;
  if (minYears) {
    const limit = new Date(now.getFullYear() - minYears, now.getMonth(), now.getDate());
    if (date > limit) return `Must be at least ${minYears} years ago`;
  }
  if (date.getFullYear() < 1900) return `Enter a real ${label}`;
  return null;
}

/** 94107 */
export const maskZip = (v) => digits(v).slice(0, 5);
export const zipError = (v) => (digits(v).length === 5 ? null : "ZIP code is 5 digits");
