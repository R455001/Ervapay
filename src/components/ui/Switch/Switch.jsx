"use client";

import { Switch as RadixSwitch } from "radix-ui";

/**
 * On/off toggle. Label it with aria-label, or with id + a <label htmlFor>.
 * Space / Enter toggle it (Radix Switch).
 */
export default function Switch({ checked, onChange, disabled, ...a11y }) {
  return (
    <RadixSwitch.Root
      className="relative h-6 w-11 shrink-0 rounded-full bg-[color-mix(in_oklab,var(--text)_16%,transparent)] p-0 transition-[background-color] duration-200 ease-[ease] disabled:opacity-50 data-[state=checked]:bg-brand-fill"
      checked={checked}
      onCheckedChange={onChange}
      disabled={disabled}
      {...a11y}
    >
      <RadixSwitch.Thumb className="block size-[18px] [transform:translateX(3px)] rounded-[50%] bg-white shadow-[0_1px_3px_rgb(0_0_0/35%)] transition-[transform] duration-200 ease-[ease] data-[state=checked]:[transform:translateX(23px)]" />
    </RadixSwitch.Root>
  );
}
