"use client";

import { useEffect } from "react";
import PageSkeleton from "@/components/data/Skeleton/Skeleton";
import EmptyState from "@/components/data/EmptyState/EmptyState";
import Button from "@/components/ui/Button/Button";
import { IconLock, IconStore } from "@/components/icons";
import sidebar from "@/components/layout/Sidebar/Sidebar.module.css";
import { useClientReady } from "@/lib/hooks/useClientReady";
import { homePath, isBusinessUser, isWorkspaceUser } from "@/lib/auth/nav";
import { DEFAULT_USER_FOR_AREA, useCurrentUser, useDemoSession } from "@/lib/demo/session";
import AppShell from "./AppShell";
import styles from "./AppShell.module.css";

/** Same frame as AppShell (empty glass sidebar + page skeleton) until the browser has the demo user. */
function ShellFallback() {
  return (
    <div className={styles.shell} aria-busy="true">
      <div className={`bm_glass ${sidebar.sidebar}`} />
      <div className={styles.column}>
        <div className={styles.main}>
          <PageSkeleton variant="list" />
        </div>
      </div>
    </div>
  );
}

/**
 * The shell for one area ("agency" — agencies and businesses — | "client" | "admin"). UI only: the demo
 * user comes from the Role dropdown. Opening a page of another area switches
 * to that area's default demo user, so every URL just works.
 * Renders after hydration only (demo data lives in the browser).
 */
export default function SignedInShell({ area, children }) {
  const ready = useClientReady();
  const user = useCurrentUser();
  const setUserId = useDemoSession((s) => s.setUserId);
  const inArea = area === "agency" ? isWorkspaceUser(user) : user?.kind === area;
  const wrongArea = ready && !inArea;

  useEffect(() => {
    if (wrongArea) setUserId(DEFAULT_USER_FOR_AREA[area]);
  }, [wrongArea, area, setUserId]);

  if (!ready || wrongArea) return <ShellFallback />;
  return <AppShell user={user}>{children}</AppShell>;
}

/**
 * Page-level role check: children only when the demo user has `permission`,
 * otherwise a "no access" panel (switch role in the Role dropdown to see it).
 */
export function RequirePermission({ permission, children }) {
  const user = useCurrentUser();
  if (user?.permissions?.includes(permission)) return children;
  return (
    <EmptyState
      icon={IconLock}
      title="Your role doesn't include this page"
      description="Pick another role in the Role dropdown at the bottom to see it."
    >
      <Button href={homePath(user)}>Go to home</Button>
    </EmptyState>
  );
}

/** Pages only an agency has (clients, client credit, ads across clients). A business sees a note. */
export function AgencyOnlyPage({ children }) {
  const user = useCurrentUser();
  if (!isBusinessUser(user)) return children;
  return (
    <EmptyState
      icon={IconStore}
      title="This page is for agencies"
      description="Clients and client credit are part of an agency account. Pick an Agency role in the Role dropdown to see it."
    >
      <Button href="/dashboard">Go to home</Button>
    </EmptyState>
  );
}
