"use client";

import { Tabs as RadixTabs } from "radix-ui";

/**
 * Underline tabs. Arrow keys move between tabs (Radix Tabs).
 *   tabs: [{ value, label, count?, content }]
 */
export default function Tabs({ tabs, defaultValue, label }) {
  return (
    <RadixTabs.Root defaultValue={defaultValue ?? tabs[0].value} className="flex flex-col gap-4">
      <RadixTabs.List
        // Many tabs on a phone: the strip scrolls, the page doesn't.
        className="flex [scrollbar-width:none] gap-5 overflow-x-auto border-b border-line"
        aria-label={label}
      >
        {tabs.map((t) => (
          <RadixTabs.Trigger
            key={t.value}
            value={t.value}
            className="-mb-px inline-flex shrink-0 items-center gap-[6px] border-b-2 border-transparent pt-2 pb-[10px] text-14 font-medium whitespace-nowrap text-muted transition-[color,border-color] duration-200 ease-[ease] hover:text-fg data-[state=active]:border-b-brand data-[state=active]:font-semibold data-[state=active]:text-fg"
          >
            {t.label}
            {t.count != null && (
              <span className="bm_tabular rounded-full bg-[color-mix(in_oklab,var(--brand)_22%,transparent)] px-[6px] text-[11px] font-bold text-[color-mix(in_oklab,var(--brand)_55%,#fff)]">
                {t.count}
              </span>
            )}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {tabs.map((t) => (
        <RadixTabs.Content key={t.value} value={t.value} className="focus-visible:outline-offset-4">
          {t.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
