"use client";

import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils/cn";

/**
 * Radio group shown as large cards (e.g. funding method).
 * options: [{ value, label, detail, detailTone?: "success", icon }]
 * Arrow keys move between cards (Radix RadioGroup).
 */
export default function ChoiceCards({ label, options, value, onChange, layout = "list" }) {
  return (
    <RadioGroup.Root
      className={cn(
        "flex flex-col gap-[10px]",
        layout === "grid" && "grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))]",
      )}
      value={value}
      onValueChange={onChange}
      aria-label={label}
    >
      {options.map(({ value: v, label: title, detail, detailTone, icon: Icon }) => (
        <RadioGroup.Item
          key={v}
          value={v}
          className="group flex w-full items-center gap-[14px] rounded-md border border-line bg-[color-mix(in_oklab,var(--text)_3%,transparent)] p-[14px] text-left transition-[border-color,background-color] duration-200 ease-[ease] hover:border-line-strong data-[state=checked]:border-brand data-[state=checked]:bg-[color-mix(in_oklab,var(--brand)_10%,transparent)] data-[state=checked]:shadow-[inset_0_0_0_1px_var(--brand)]"
        >
          {Icon && (
            <span
              className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[color-mix(in_oklab,var(--text)_6%,transparent)] text-muted group-data-[state=checked]:bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] group-data-[state=checked]:text-brand-ink"
              aria-hidden
            >
              <Icon size={18} />
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-14 font-semibold">{title}</span>
            {detail && (
              <span className={cn("text-12 text-muted", detailTone === "success" && "text-success")}>{detail}</span>
            )}
          </span>
          <span
            className="grid size-5 shrink-0 place-items-center rounded-[50%] border-2 border-line-strong group-data-[state=checked]:border-brand"
            aria-hidden
          >
            <RadioGroup.Indicator className="size-[10px] rounded-[50%] bg-brand-fill" />
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
