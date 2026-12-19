"use client";

import { ProfileForm, Notifications } from "@/app/(app)/settings/_components/GeneralSettings";
import SecurityPage from "@/app/(app)/settings/_components/SecurityPage";
import { useCurrentUser } from "@/lib/demo/session";
import styles from "./client-pages.module.css";

/** Client user's own settings: profile, alerts, password, 2FA, devices. Branding is the agency's. */
export default function ClientSettings() {
  const user = useCurrentUser();
  if (!user) return null;
  return (
    <div className={styles.page}>
      <div className={styles.settingsTop}>
        <ProfileForm user={user} />
        <Notifications />
      </div>
      <SecurityPage />
    </div>
  );
}
