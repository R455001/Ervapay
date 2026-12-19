import Sidebar from "@/components/layout/Sidebar/Sidebar";
import Topbar from "@/components/layout/Topbar/Topbar";
import DemoStateSwitcher from "@/components/dev/DemoStateSwitcher";
import styles from "./AppShell.module.css";

/** Signed-in layout: floating glass sidebar + sticky top bar + page content. */
export default function AppShell({ user, children }) {
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <Sidebar user={user} />
      <div className={styles.column}>
        <Topbar user={user} />
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
      </div>
      {/* TEMPORARY: review empty / loading / error states on demo data */}
      <DemoStateSwitcher />
    </div>
  );
}
