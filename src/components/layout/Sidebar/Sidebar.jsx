import { Suspense } from "react";
import Link from "next/link";
import { IconHelp } from "@/components/icons";
import { ActiveSidebarNav, SidebarNav } from "./SidebarNav";
import SignOutButton from "./SignOutButton";
import BrandMark from "@/components/theme/BrandMark";
import { homeFor, isAdminUser, isClientUser } from "@/lib/auth/nav";
import styles from "./Sidebar.module.css";

const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  sub_admin: "Sub Admin",
  finance: "Finance",
  ad_manager: "Ad Manager",
  client_admin: "Client",
  client_member: "Client",
};

export function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/** Desktop sidebar — the floating glass panel (hidden below 1024px). */
export default function Sidebar({ user }) {
  return (
    <aside className={`bm_glass ${styles.sidebar}`}>
      <SidebarContent user={user} />
    </aside>
  );
}

/** Brand + nav + help + user. Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ user, onNavigate }) {
  const client = isClientUser(user);
  return (
    <div className={styles.content}>
      <Link href={homeFor(user).href} className={styles.brand} onClick={onNavigate}>
        {client ? (
          <BrandMark
            classes={styles}
            name={user.agency.name}
            monogram={user.agency.monogram}
            subtitle="Client portal"
          />
        ) : isAdminUser(user) ? (
          <BrandMark classes={styles} tag="Internal" />
        ) : (
          <BrandMark classes={styles} />
        )}
      </Link>

      <div className={styles.navScroll}>
        {/* usePathname needs a Suspense boundary under Cache Components
            (pages with unknown dynamic params). The fallback is the same
            list without an active item, so nothing jumps. */}
        <Suspense fallback={<SidebarNav user={user} />}>
          <ActiveSidebarNav user={user} onNavigate={onNavigate} />
        </Suspense>
      </div>

      <div className={styles.footer}>
        <div className={styles.helpCard}>
          <span className={styles.helpIcon}>
            <IconHelp size={16} />
          </span>
          <p className={styles.helpTitle}>Need help?</p>
          <p className={styles.helpText}>Check our documentation</p>
          <Link href="/support" className={styles.helpButton} onClick={onNavigate}>
            View docs
          </Link>
        </div>

        <div className={styles.userCard}>
          <span className={styles.avatar} aria-hidden>
            {initials(user.name)}
          </span>
          <div className={styles.userText}>
            <p className={styles.userName}>
              <span className="bm_truncate">{user.name}</span>
              <span className={styles.roleBadge}>{ROLE_LABELS[user.role] ?? user.role}</span>
            </p>
            <p className={`bm_truncate ${styles.businessName}`}>{user.businessName}</p>
          </div>
          <SignOutButton className={styles.signOut} />
        </div>
        {client && (
          <p className={styles.poweredBy}>
            Powered by <strong>BizzMoney</strong>
          </p>
        )}
      </div>
    </div>
  );
}
