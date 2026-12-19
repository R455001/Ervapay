"use client";

import { ToggleGroup } from "radix-ui";
import { cn } from "@/lib/utils/cn";

/* "solid": items inside one dark track (chart filters, date ranges)
   "pills": separate outlined pills (list tabs, e.g. Activity ledger) */
const GROUP = {
  solid: "p-[2px] bg-[rgb(0_0_0/30%)] border border-line rounded-[10px]",
  pills: "flex-wrap gap-2",
};
const ITEM =
  "font-medium text-muted whitespace-nowrap rounded-sm transition-[color,background-color] duration-200 ease-[ease] hover:text-fg " +
  "data-[state=on]:font-semibold data-[state=on]:text-white data-[state=on]:bg-brand-fill data-[state=on]:border-brand " +
  "data-[state=on]:shadow-[0_2px_8px_color-mix(in_oklab,var(--brand)_35%,transparent)]";
const ITEM_SIZE = { md: "px-3 py-1 text-12" };
const ITEM_PILL = "px-3 py-[3px] border border-line-strong rounded-full";

/**
 * Single-choice pill group (chart filters, date ranges, list tabs).
 * Arrow keys move between options (Radix ToggleGroup).
 *
 *   <SegmentedControl label="Date range" value={range} onChange={setRange}
 *     options={["7D", "30D"]} />          // or [{ value, label }]
 */
export default function SegmentedControl({ label, options, value, onChange, size = "md", variant = "solid" }) {
  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));

  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      // Radix sends "" when the active item is clicked again — keep a value.
      onValueChange={(next) => next && onChange(next)}
      aria-label={label}
      className={cn("inline-flex shrink-0 gap-[2px]", GROUP[variant])}
    >
      {items.map((item) => (
        <ToggleGroup.Item
          key={item.value}
          value={item.value}
          className={cn(ITEM, ITEM_SIZE[size], variant === "pills" && ITEM_PILL)}
          aria-label={item.ariaLabel}
          title={item.ariaLabel}
        >
          {item.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
