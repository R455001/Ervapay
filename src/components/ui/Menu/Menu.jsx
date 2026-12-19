"use client";

import { DropdownMenu } from "radix-ui";
import { IconMoreVertical } from "@/components/icons";

/**
 * Row / card "more actions" menu (⋮). Arrow keys move, Esc closes (Radix).
 *   items: [{ label, onSelect, tone?: "danger", disabled? } | "separator"]
 * Not modal, so a dialog opened from an item never fights the menu for focus.
 */
export default function Menu({ label, items, trigger }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className={
          trigger
            ? undefined
            : "grid size-8 place-items-center rounded-sm text-muted transition-[color,background-color] duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--text)_6%,transparent)] hover:text-fg data-[state=open]:bg-[color-mix(in_oklab,var(--text)_6%,transparent)] data-[state=open]:text-fg"
        }
        aria-label={label}
        asChild={Boolean(trigger)}
      >
        {trigger ?? <IconMoreVertical size={18} />}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-[var(--z-popover)] min-w-[180px] rounded-md border border-line-strong bg-[color-mix(in_oklab,var(--surface)_97%,transparent)] p-1 shadow-[0_16px_40px_rgb(0_0_0/45%)]"
          align="end"
          sideOffset={6}
        >
          {items.map((item, i) =>
            item === "separator" ? (
              <DropdownMenu.Separator key={`sep-${i}`} className="my-1 h-px bg-line" />
            ) : (
              <DropdownMenu.Item
                key={item.label}
                className="cursor-pointer rounded-sm px-3 py-2 text-[13px] font-medium outline-none data-disabled:cursor-not-allowed data-disabled:opacity-45 data-highlighted:bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] data-[tone=danger]:text-[color-mix(in_oklab,var(--danger)_70%,#fff)] data-[tone=danger]:data-highlighted:bg-[color-mix(in_oklab,var(--danger)_14%,transparent)]"
                data-tone={item.tone}
                disabled={item.disabled}
                onSelect={item.onSelect}
              >
                {item.label}
              </DropdownMenu.Item>
            ),
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
