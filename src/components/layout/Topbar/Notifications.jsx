"use client";

import Link from "next/link";
import { useState } from "react";
import { Popover } from "radix-ui";
import { IconBell } from "@/components/icons";
import { isAdminUser, isClientUser, isBusinessUser } from "@/lib/auth/nav";
import { ADMIN_NOTIFICATIONS, AGENCY_NOTIFICATIONS, CLIENT_NOTIFICATIONS } from "@/lib/dev/demo-notifications";
import styles from "./Notifications.module.css";

const TONE_LABEL = { danger: "Problem", warning: "Needs attention", success: "Done", info: "Update" };

/** Bell + panel: newest first, unread marked, each item opens where it's handled. */
export default function Notifications({ user }) {
  const initial = isClientUser(user)
    ? CLIENT_NOTIFICATIONS
    : isAdminUser(user)
      ? ADMIN_NOTIFICATIONS
      : isBusinessUser(user)
        ? AGENCY_NOTIFICATIONS.filter((n) => !/^\/(clients|credit)(\/|$)/.test(n.href))
        : AGENCY_NOTIFICATIONS;
  const [items, setItems] = useState(initial);
  const [open, setOpen] = useState(false);
  const unread = items.filter((n) => n.unread).length;
  const read = (id) => setItems((list) => list.map((n) => (n.id === id || id === "all" ? { ...n, unread: false } : n)));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={styles.bell}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      >
        <IconBell size={20} />
        {unread > 0 && (
          <span className={`bm_tabular ${styles.count}`} aria-hidden>
            {unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.panel}
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-label="Notifications"
        >
          <header className={styles.head}>
            <h2 className={styles.title}>Notifications</h2>
            <button type="button" className={styles.markAll} onClick={() => read("all")} disabled={!unread}>
              Mark all as read
            </button>
          </header>
          {items.length ? (
            <ul className={styles.list}>
              {items.map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.href}
                    className={styles.item}
                    data-unread={n.unread || undefined}
                    onClick={() => {
                      read(n.id);
                      setOpen(false);
                    }}
                  >
                    <span className={styles.dot} data-tone={n.tone} aria-hidden />
                    <span className={styles.body}>
                      <span className={styles.itemTitle}>
                        {n.title}
                        <span className="bm_sr_only">
                          {" "}
                          ({TONE_LABEL[n.tone]}
                          {n.unread ? ", unread" : ""})
                        </span>
                      </span>
                      <span className={styles.text}>{n.text}</span>
                      <span className={styles.when}>{n.when}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>You&apos;re all caught up.</p>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
