"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChevronDown, IconChevronRight } from "@/components/icons";
import { findActive, navForUser } from "@/lib/auth/nav";
import styles from "./Sidebar.module.css";

/**
 * Sidebar links with active state.
 * - One group open at a time; the group of the current page opens itself.
 * - Takes the plain `user` object (not the nav items): icons are functions and
 *   cannot cross from server to client components, so the list is built here.
 * - `onNavigate` lets the mobile drawer close after a link is clicked.
 */
export function ActiveSidebarNav({ user, onNavigate }) {
  const pathname = usePathname();
  return <SidebarNav user={user} pathname={pathname} onNavigate={onNavigate} />;
}

/** Same list without a pathname — the Suspense fallback while the route resolves. */
export function SidebarNav({ user, pathname = null, onNavigate }) {
  const items = useMemo(() => navForUser(user), [user]);
  const { group: activeGroup, item: activeItem } = findActive(items, pathname);

  // The open group follows the page: when the route moves to another group,
  // that group opens. The user can still open/close groups in between.
  const [openGroup, setOpenGroup] = useState(activeGroup?.id ?? null);
  const [lastActiveGroup, setLastActiveGroup] = useState(activeGroup?.id ?? null);
  if ((activeGroup?.id ?? null) !== lastActiveGroup) {
    setLastActiveGroup(activeGroup?.id ?? null);
    if (activeGroup) setOpenGroup(activeGroup.id);
  }

  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {items.map((item) =>
          item.children ? (
            <NavGroup
              key={item.id}
              item={item}
              open={openGroup === item.id}
              containsActive={activeGroup?.id === item.id}
              activeItemId={activeItem?.id}
              onToggle={() => setOpenGroup((current) => (current === item.id ? null : item.id))}
              onNavigate={onNavigate}
            />
          ) : (
            <li key={item.id}>
              <Link
                href={item.href}
                className={styles.item}
                aria-current={activeItem?.id === item.id ? "page" : undefined}
                onClick={onNavigate}
              >
                <item.icon size={20} className={styles.icon} />
                <span>{item.label}</span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

function NavGroup({ item, open, containsActive, activeItemId, onToggle, onNavigate }) {
  const panelId = `nav-group-${item.id}`;
  const Chevron = open ? IconChevronDown : IconChevronRight;

  return (
    <li>
      <button
        type="button"
        className={styles.item}
        data-contains-active={containsActive || undefined}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <item.icon size={20} className={styles.icon} />
        <span>{item.label}</span>
        <Chevron size={18} className={styles.chevron} />
      </button>

      <div id={panelId} className={styles.groupPanel} data-open={open || undefined}>
        <ul className={styles.subList} inert={!open || undefined}>
          {item.children.map((child) => (
            <li key={child.id}>
              <Link
                href={child.href}
                className={styles.subItem}
                aria-current={activeItemId === child.id ? "page" : undefined}
                onClick={onNavigate}
              >
                <span className={styles.dot} aria-hidden />
                <span>{child.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
