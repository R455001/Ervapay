"use client";

import { useRef } from "react";

/**
 * Six one-digit boxes (B2b, B3). Typing moves forward, Backspace moves back,
 * arrow keys move, pasting a code fills every box, and phones can offer the
 * code from an SMS/email (autocomplete="one-time-code" on the first box).
 *   value: string of up to `length` digits · onChange(nextValue)
 */
export default function OtpInput({
  value = "",
  onChange,
  length = 6,
  label = "Verification code",
  invalid,
  autoFocus,
}) {
  const refs = useRef([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function setAt(i, digit) {
    const next = chars.slice();
    next[i] = digit;
    onChange(next.join("").slice(0, length));
  }

  function handleChange(i, e) {
    const typed = e.target.value.replace(/\D/g, "");
    if (!typed) return;
    if (typed.length > 1) {
      // paste or one-time-code autofill into a single box
      const filled = (chars.slice(0, i).join("") + typed).slice(0, length);
      onChange(filled);
      focus(filled.length);
      return;
    }
    setAt(i, typed);
    focus(i + 1);
  }

  function handleKeyDown(i, e) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (chars[i]) setAt(i, "");
      else if (i > 0) {
        setAt(i - 1, "");
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  }

  function handlePaste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    focus(pasted.length);
  }

  return (
    <div className="grid grid-cols-[repeat(6,minmax(0,52px))] gap-[10px]" role="group" aria-label={label}>
      {chars.map((c, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className="bm_tabular h-[58px] w-full rounded-md border border-line bg-[rgb(0_0_0/25%)] text-center text-24 font-bold caret-brand transition-[border-color,box-shadow] duration-200 ease-[ease] focus-visible:border-brand focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] focus-visible:outline-none aria-invalid:border-danger data-filled:border-line-strong"
          value={c}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={length}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          autoFocus={autoFocus && i === 0}
          data-filled={c ? "" : undefined}
        />
      ))}
    </div>
  );
}
