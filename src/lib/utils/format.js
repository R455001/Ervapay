/**
 * Number formatting for money UI. Always Intl — never string concatenation —
 * so separators, signs and currency symbols are correct.
 */

const currencyFormatters = new Map();

function currencyFormatter(currency, { compact, decimals }) {
  const key = `${currency}|${compact}|${decimals}`;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(
      key,
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        notation: compact ? "compact" : "standard",
        minimumFractionDigits: compact ? 0 : decimals,
        maximumFractionDigits: compact ? 1 : decimals,
      }),
    );
  }
  return currencyFormatters.get(key);
}

/**
 * formatMoney(1420)                      → "$1,420.00"
 * formatMoney(-1420, { sign: true })     → "-$1,420.00"
 * formatMoney(15000, { sign: true })     → "+$15,000.00"
 * formatMoney(58400, { compact: true })  → "$58.4K"
 * formatMoney(5840, { decimals: 0 })     → "$5,840"
 */
export function formatMoney(amount, { currency = "USD", sign = false, compact = false, decimals = 2 } = {}) {
  const text = currencyFormatter(currency, { compact, decimals }).format(Math.abs(amount));
  if (amount < 0) return `-${text}`;
  return sign && amount > 0 ? `+${text}` : text;
}

/** formatPercent(5.5, { sign: true }) → "+5.5%" */
export function formatPercent(value, { sign = false, decimals = 1 } = {}) {
  const text = `${Math.abs(value).toFixed(decimals)}%`;
  if (value < 0) return `-${text}`;
  return sign && value > 0 ? `+${text}` : text;
}

/** formatNumber(1284) → "1,284" */
export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}
