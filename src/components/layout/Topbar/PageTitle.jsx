"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pageMeta } from "@/lib/auth/nav";
import styles from "./Topbar.module.css";

/** Breadcrumb + page title, read from the nav config for the current path. */
export function ActivePageTitle({ home }) {
  const pathname = usePathname();
  return <PageTitle home={home} {...pageMeta(pathname)} />;
}

/** home = { href, label } — "BizzMoney" for agencies, the agency name in the client app. */
export function PageTitle({ title = "", trail = [], home = { href: "/dashboard", label: "BizzMoney" } }) {
  return (
    <div className={styles.titleBlock}>
      <nav aria-label="Breadcrumb">
        <ol className={styles.breadcrumb}>
          <li>
            <Link href={home.href}>{home.label}</Link>
          </li>
          {trail.map((crumb, i) => (
            <li key={crumb} aria-current={i === trail.length - 1 ? "page" : undefined}>
              {crumb}
            </li>
          ))}
        </ol>
      </nav>
      <p className={styles.title}>{title || " "}</p>
    </div>
  );
}
