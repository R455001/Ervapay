"use client";

import { Dialog } from "radix-ui";
import { IconClose } from "@/components/icons";

/**
 * Side panel from the right (520px; full screen on phones).
 * Same accessibility as Modal: focus trap, Esc, scroll lock (Radix Dialog).
 *   header actions → `actions`; sticky bottom area → `footer`.
 */
export default function Drawer({ open, onOpenChange, title, actions, footer, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[var(--z-modal)] animate-fade-in bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] backdrop-blur-[6px]" />
        <Dialog.Content
          className="fixed inset-[0_0_0_auto] z-[var(--z-modal)] flex w-[min(520px,100vw)] animate-slide-in flex-col border-l border-line bg-[color-mix(in_oklab,var(--surface)_96%,transparent)] shadow-[-24px_0_64px_rgb(0_0_0/45%)] backdrop-blur-[var(--glass-blur)]"
          aria-describedby={undefined}
        >
          <header className="flex items-center gap-3 border-b border-line px-5 py-4">
            <Dialog.Close
              className="grid size-9 shrink-0 place-items-center rounded-sm text-muted hover:bg-[color-mix(in_oklab,var(--text)_8%,transparent)] hover:text-fg"
              aria-label="Close"
            >
              <IconClose size={18} />
            </Dialog.Close>
            <Dialog.Title className="flex-1 text-18 font-bold">{title}</Dialog.Title>
            {actions && <div className="flex gap-2">{actions}</div>}
          </header>
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-6 py-5">
            {children}
          </div>
          {footer && (
            <footer className="border-t border-line px-6 pt-4 pb-[calc(var(--space-5)+env(safe-area-inset-bottom))]">
              {footer}
            </footer>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
