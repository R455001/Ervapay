"use client";

import { Select as RadixSelect } from "radix-ui";
import { IconCheck, IconChevronDown } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

/**
 * Compact dropdown for filters.
 *   options: [{ value, label }] — value must not be "" (Radix rule); use "all".
 *   In a form, pass Field's a11y props (id, aria-describedby, aria-invalid)
 *   and `block` to fill the row; "" as value shows the placeholder.
 */
export default function Select({ label, value, onChange, options, placeholder = "Select…", block = false, ...a11y }) {
  return (
    <RadixSelect.Root value={value || undefined} onValueChange={onChange}>
      <RadixSelect.Trigger
        className={cn(
          "inline-flex h-10 min-w-[140px] items-center justify-between gap-2 rounded-md border border-line bg-[rgb(0_0_0/25%)] pr-3 pl-[14px] text-[13px] font-medium whitespace-nowrap transition-[border-color] duration-200 ease-[ease] hover:border-line-strong focus-visible:border-brand focus-visible:outline-none aria-invalid:border-danger data-placeholder:text-muted data-[state=open]:border-brand data-[state=open]:outline-none [&_[data-placeholder]]:text-muted",
          block && "h-11 w-full text-14",
        )}
        aria-label={a11y.id ? undefined : label}
        {...a11y}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon className="text-muted">
          <IconChevronDown size={16} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          className="z-[var(--z-popover)] max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-line-strong bg-[color-mix(in_oklab,var(--surface)_97%,transparent)] shadow-[0_16px_40px_rgb(0_0_0/45%)]"
          position="popper"
          sideOffset={6}
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((o) => (
              <RadixSelect.Item
                key={o.value}
                value={o.value}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-2 text-[13px] outline-none data-highlighted:bg-[color-mix(in_oklab,var(--brand)_14%,transparent)]"
              >
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="text-brand-ink">
                  <IconCheck size={14} />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
