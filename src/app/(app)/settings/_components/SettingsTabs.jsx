"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./settings.module.css";

const TABS = [
  { href: "/settings", label: "General" },
  { href: "/settings/branding", label: "Branding" },
  { href: "/settings/security", label: "Security" },
];

function Tabs({ active }) {
  return (
    <nav className={styles.tabs} aria-label="Settings sections">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} className={styles.tab} aria-current={t.href === active ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

/** Page tabs for Settings — real links, so each section has its own URL. */
export default function SettingsTabs() {
  const pathname = usePathname();
  const active = [...TABS].reverse().find((t) => pathname === t.href || pathname.startsWith(`${t.href}/`))?.href;
  return <Tabs active={active} />;
}

/** Same tabs without an active one, while the path is read. */
export function SettingsTabsFallback() {
  return <Tabs active={null} />;
}
