"use client";

import { Select } from "radix-ui";
import { IconBank, IconCheck, IconChevronDown } from "@/components/icons";

function BankRow({ bank, meta }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-brand-ink"
        aria-hidden
      >
        <IconBank size={18} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="bm_truncate text-14 font-semibold">
          {bank.bank} <span className="bm_tabular bm_text_muted">•••• {bank.last4}</span>
        </span>
        <span className="bm_truncate text-12 text-muted">{meta(bank)}</span>
      </span>
    </span>
  );
}

/**
 * Pick one of the linked banks. Keyboard + screen reader support from
 * Radix Select. `meta(bank)` renders the second line.
 */
export default function BankSelect({ banks, value, onChange, meta = (b) => b.account, ...a11y }) {
  const selected = banks.find((b) => b.id === value);
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        className="flex min-h-[62px] w-full items-center justify-between gap-3 rounded-md border border-line bg-[rgb(0_0_0/25%)] py-[10px] pr-4 pl-3 text-left transition-[border-color,box-shadow] duration-200 ease-[ease] hover:border-line-strong focus-visible:border-brand focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] focus-visible:outline-none aria-invalid:border-danger data-[state=open]:border-brand data-[state=open]:shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_25%,transparent)] data-[state=open]:outline-none"
        {...a11y}
      >
        {selected ? <BankRow bank={selected} meta={meta} /> : <span className="bm_text_muted">Choose a bank</span>}
        <Select.Icon className="shrink-0 text-muted">
          <IconChevronDown size={18} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="z-[calc(var(--z-modal)+1)] max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-line-strong bg-[color-mix(in_oklab,var(--surface)_97%,transparent)] shadow-[0_16px_40px_rgb(0_0_0/45%)] backdrop-blur-[var(--glass-blur)]"
          position="popper"
          sideOffset={6}
        >
          <Select.Viewport className="p-1">
            {banks.map((bank) => (
              <Select.Item
                key={bank.id}
                value={bank.id}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-sm p-2 outline-none data-highlighted:bg-[color-mix(in_oklab,var(--brand)_14%,transparent)]"
              >
                <Select.ItemText asChild>
                  <span>
                    <BankRow bank={bank} meta={meta} />
                  </span>
                </Select.ItemText>
                <Select.ItemIndicator className="shrink-0 text-brand-ink">
                  <IconCheck size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
