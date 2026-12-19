"use client";

import { useState } from "react";

const toText = (n) =>
  n == null || Number.isNaN(n) ? "" : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Money input: "$" prefix, digits and one decimal point only, thousands
 * separators shown when not editing. `value` is a number or null.
 *   action  optional element on the right (e.g. a MAX button); else "USD".
 */
export default function AmountInput({ value, onChange, onBlur, action, ...props }) {
  const [draft, setDraft] = useState(null); // what the user typed, until blur

  function handleChange(e) {
    // Keep digits and the first "."; commas from the formatted value drop out.
    const cleaned = e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
    const [whole, cents = ""] = cleaned.split(".");
    const text = cents.length > 2 ? `${whole}.${cents.slice(0, 2)}` : cleaned;
    setDraft(text);
    onChange(text === "" || text === "." ? null : Number(text));
  }

  return (
    <div
      className="flex h-14 items-center gap-2 rounded-md border border-line bg-[rgb(0_0_0/25%)] px-4 transition-[border-color,box-shadow] duration-200 ease-[ease] focus-within:border-brand focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] data-invalid:border-danger"
      data-invalid={props["aria-invalid"] || undefined}
    >
      <span className="text-24 font-semibold text-muted" aria-hidden>
        $
      </span>
      <input
        {...props}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className="bm_tabular min-w-0 flex-1 border-0 bg-transparent text-24 font-bold placeholder:text-[color-mix(in_oklab,var(--text-muted)_60%,transparent)] focus:outline-none"
        value={draft ?? toText(value)}
        // Select the whole amount on focus so typing or pasting replaces it.
        // The text itself doesn't change on focus — changing it would drop the
        // selection and new digits would be appended to the old amount.
        onFocus={(e) => e.target.select()}
        onChange={handleChange}
        onBlur={(e) => {
          setDraft(null);
          onBlur?.(e);
        }}
        placeholder="0.00"
      />
      {action ?? <span className="text-12 font-semibold tracking-[0.06em] text-muted">USD</span>}
    </div>
  );
}
