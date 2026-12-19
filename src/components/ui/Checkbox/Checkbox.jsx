"use client";

import { useId } from "react";
import { Checkbox as RadixCheckbox } from "radix-ui";
import { IconCheck } from "@/components/icons";

/** Checkbox with its label (children). Space toggles it (Radix Checkbox). */
export default function Checkbox({ checked, onChange, children, invalid, describedBy, id: idProp }) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <div className="flex items-start gap-[10px]">
      <RadixCheckbox.Root
        id={id}
        className="mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] border-line-strong bg-[rgb(0_0_0/25%)] text-white transition-[background-color,border-color] duration-200 ease-[ease] aria-invalid:border-danger data-[state=checked]:border-brand data-[state=checked]:bg-brand-fill"
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      >
        <RadixCheckbox.Indicator>
          <IconCheck size={14} strokeWidth={3} />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label
        htmlFor={id}
        className="cursor-pointer text-[13px] leading-normal text-muted [&_a]:font-semibold [&_a]:text-brand-ink [&_a]:underline [&_a]:underline-offset-2"
      >
        {children}
      </label>
    </div>
  );
}
