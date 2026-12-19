"use client";

import { useState } from "react";
import { Dialog, VisuallyHidden } from "radix-ui";
import { IconClose, IconMenu } from "@/components/icons";
import { SidebarContent } from "@/components/layout/Sidebar/Sidebar";
import styles from "./MobileNav.module.css";

/** Below 1024px the sidebar becomes a slide-in drawer opened from the top bar. */
export default function MobileNav({ user }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className={styles.trigger} aria-label="Open menu">
        <IconMenu size={22} />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={`bm_glass ${styles.drawer}`} aria-describedby={undefined}>
          <VisuallyHidden.Root>
            <Dialog.Title>Menu</Dialog.Title>
          </VisuallyHidden.Root>
          <Dialog.Close className={styles.close} aria-label="Close menu">
            <IconClose size={20} />
          </Dialog.Close>
          <SidebarContent user={user} onNavigate={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
