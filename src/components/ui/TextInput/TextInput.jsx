import { cn } from "@/lib/utils/cn";

/** Shared look of TextInput and TextArea. */
export const INPUT_CLASSES =
  "w-full h-11 px-[14px] text-14 bg-[rgb(0_0_0/25%)] border border-line rounded-md " +
  "transition-[border-color,box-shadow] duration-200 ease-[ease] " +
  "focus-visible:border-brand focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] " +
  "aria-invalid:border-danger " +
  // Read-only values (e.g. sign-in email) look fixed, not editable.
  "read-only:text-muted read-only:cursor-default read-only:bg-[color-mix(in_oklab,var(--text)_3%,transparent)] read-only:border-dashed";

/** Single-line text input in the glass style. Works with RHF `register`. */
export default function TextInput({ className, ref, ...props }) {
  return <input ref={ref} className={cn(INPUT_CLASSES, className)} {...props} />;
}
