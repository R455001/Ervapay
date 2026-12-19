"use client";

import { useState } from "react";
import { IconCheck, IconEye, IconEyeOff } from "@/components/icons";
import { PASSWORD_RULES } from "@/lib/auth/password";
import { cn } from "@/lib/utils/cn";

/** Password field with a show/hide button. Works with RHF `register`. */
export default function PasswordInput({ ref, ...props }) {
  const [shown, setShown] = useState(false);
  return (
    <div
      className="flex h-11 items-center rounded-md border border-line bg-[rgb(0_0_0/25%)] transition-[border-color,box-shadow] duration-200 ease-[ease] focus-within:border-brand focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] data-invalid:border-danger"
      data-invalid={props["aria-invalid"] || undefined}
    >
      <input
        ref={ref}
        type={shown ? "text" : "password"}
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-[14px] text-14 focus:outline-none"
        {...props}
      />
      <button
        type="button"
        className="grid h-full w-10 place-items-center text-muted hover:text-fg"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
      >
        {shown ? <IconEyeOff size={18} /> : <IconEye size={18} />}
      </button>
    </div>
  );
}

export { PASSWORD_RULES } from "@/lib/auth/password";

const LEVELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/** 4-step strength meter + the rule checklist (B2). */
/** Meter color for a strength level: 1–2 warning, 3–4 success. */
const tone = (level) => (level >= 3 ? "success" : level >= 1 ? "warning" : null);

export function PasswordMeter({ value = "", id }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length;
  return (
    <div className="flex flex-col gap-2" id={id}>
      <div className="grid grid-cols-4 gap-[6px]" aria-hidden>
        {PASSWORD_RULES.map((r, i) => (
          <span
            key={r.id}
            data-on={i < passed || undefined}
            data-level={passed}
            className={cn(
              "h-1 rounded-full bg-chart-track transition-[background-color] duration-200 ease-[ease]",
              i < passed && tone(passed) === "warning" && "bg-warning",
              i < passed && tone(passed) === "success" && "bg-success",
            )}
          />
        ))}
      </div>
      <p className="text-12 text-muted" aria-live="polite">
        Password strength:{" "}
        <strong
          data-level={passed}
          className={cn(tone(passed) === "warning" && "text-warning", tone(passed) === "success" && "text-success")}
        >
          {value ? LEVELS[passed] : "—"}
        </strong>
      </p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-4 gap-y-1 text-12 text-muted">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(value);
          return (
            <li
              key={r.id}
              data-ok={ok || undefined}
              className={cn("flex items-center gap-[6px]", ok && "text-success")}
            >
              {ok ? (
                <IconCheck size={13} strokeWidth={2.6} />
              ) : (
                <span className="size-3 rounded-[50%] border-[1.5px] border-line-strong" aria-hidden />
              )}
              {r.label}
              <span className="bm_sr_only">{ok ? " — done" : " — not yet"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
