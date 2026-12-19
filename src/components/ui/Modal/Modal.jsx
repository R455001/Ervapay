"use client";

import { Dialog } from "radix-ui";
import { IconClose } from "@/components/icons";
import { cn } from "@/lib/utils/cn";

const SIZES = { sm: "sm:max-w-[420px]", md: "sm:max-w-[540px]", lg: "sm:max-w-[880px]" };

/**
 * Glass dialog. Centered on desktop; a bottom sheet on phones.
 * Focus trap, Esc to close and scroll lock come from Radix Dialog.
 *
 *   <Modal open={open} onOpenChange={setOpen} title="Add funds"
 *          description="…" trigger={<Button>Add funds</Button>} footer={…}>
 *     …form fields…
 *   </Modal>
 *
 * `trigger` is optional (pass `open`/`onOpenChange` to control it yourself).
 * Wrap body + footer in a <form> by passing `as="form"` and `onSubmit`.
 */
export default function Modal({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  footer,
  size = "md",
  as: Body = "div",
  onSubmit,
  children,
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[var(--z-modal)] animate-fade-in-fast bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] backdrop-blur-[6px]" />
        <Dialog.Content
          className={cn(
            // phones: bottom sheet
            "fixed right-0 bottom-0 left-0 z-[var(--z-modal)] flex max-h-[92dvh] animate-sheet-in rounded-[var(--radius-lg)_var(--radius-lg)_0_0] border border-b-0 border-line bg-[color-mix(in_oklab,var(--surface)_94%,transparent)] shadow-[0_24px_64px_rgb(0_0_0/50%)] backdrop-blur-[var(--glass-blur)]",
            "sm:inset-[50%_auto_auto_50%] sm:max-h-[calc(100dvh-48px)] sm:w-[calc(100vw-32px)] sm:[transform:translate(-50%,-50%)] sm:animate-pop-in sm:rounded-lg sm:border-b",
            SIZES[size],
          )}
          // Without a description Radix needs aria-describedby={undefined} explicitly.
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <Body
            // min-w-0: else long content makes the sheet wider than the screen
            className="flex min-h-0 min-w-0 flex-1 flex-col"
            onSubmit={onSubmit}
            noValidate={Body === "form" || undefined}
          >
            <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
              <div>
                <Dialog.Title className="text-[22px] font-bold tracking-[-0.01em]">{title}</Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-[13px] text-muted">{description}</Dialog.Description>
                )}
              </div>
              <Dialog.Close
                className="grid size-8 shrink-0 place-items-center rounded-[50%] bg-[color-mix(in_oklab,var(--text)_6%,transparent)] text-muted transition-[color,background-color] duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--text)_12%,transparent)] hover:text-fg"
                aria-label="Close"
              >
                <IconClose size={18} />
              </Dialog.Close>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-6 pt-0 pb-2">
              {children}
            </div>
            {footer && (
              // phones: full-width stacked actions, primary on top
              <footer className="flex items-center justify-end gap-3 px-6 pt-5 pb-6 max-sm:flex-col-reverse max-sm:items-stretch max-sm:pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
                {footer}
              </footer>
            )}
          </Body>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** A button that closes the dialog (e.g. Cancel). */
export function ModalClose({ children }) {
  return <Dialog.Close asChild>{children}</Dialog.Close>;
}
