import { Suspense } from "react";
import Link from "next/link";
import { IconSettings } from "@/components/icons";
import MobileNav from "@/components/layout/MobileNav/MobileNav";
import { initials } from "@/components/layout/Sidebar/Sidebar";
import { ActivePageTitle, PageTitle } from "./PageTitle";
import SearchBox from "./SearchBox";
import Notifications from "./Notifications";
import { homeFor, isAdminUser, isClientUser } from "@/lib/auth/nav";
import styles from "./Topbar.module.css";

/** Floating glass top bar: page title on the left, search + actions on the right. */
export default function Topbar({ user }) {
  const home = homeFor(user);
  const settingsHref = isClientUser(user) ? "/client/settings" : isAdminUser(user) ? "/admin/settings" : "/settings";
  return (
    <header className={`bm_glass ${styles.topbar}`}>
      <div className={styles.left}>
        <MobileNav user={user} />
        {/* usePathname under Cache Components → Suspense (see Sidebar). */}
        <Suspense fallback={<PageTitle home={home} />}>
          <ActivePageTitle home={home} />
        </Suspense>
      </div>

      <div className={styles.right}>
        <SearchBox user={user} />
        <Notifications key={user.id} user={user} />
        <Link href={settingsHref} className={`${styles.iconButton} ${styles.hideOnMobile}`} aria-label="Settings">
          <IconSettings size={20} />
        </Link>
        {/* Name for screen readers as text, not aria-label, so it includes what's visible */}
        <Link href={settingsHref} className={styles.avatar}>
          <span aria-hidden>{initials(user.name)}</span>
          <span className="bm_sr_only">Account settings for {user.name}</span>
        </Link>
      </div>
    </header>
  );
}
