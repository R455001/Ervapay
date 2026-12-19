import { useId } from "react";

/**
 * Label + control + hint/error. Gives the control an id and wires
 * aria-describedby / aria-invalid through the render prop.
 *
 *   <Field label="Deposit amount" aside="USD" error={errors.amount?.message}>
 *     {(a11y) => <AmountInput {...a11y} … />}
 *   </Field>
 */
export default function Field({ label, aside, hint, error, children }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-12 font-semibold tracking-[0.06em] text-muted uppercase">
          {label}
        </label>
        {aside && <span className="text-12 font-semibold text-success">{aside}</span>}
      </div>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && !error && (
        <p id={hintId} className="text-12 text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className="text-12 font-semibold text-[color-mix(in_oklab,var(--danger)_70%,#fff)]"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
