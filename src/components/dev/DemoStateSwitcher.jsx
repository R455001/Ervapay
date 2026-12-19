"use client";

import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select/Select";
import { homePath } from "@/lib/auth/nav";
import { DEMO_SCENARIOS, useDemoScenario, useDemoScenarioStore } from "@/lib/dev/demo-scenario";
import { DEMO_ROLES, useDemoSession, userFor } from "@/lib/demo/session";
import styles from "./DemoStateSwitcher.module.css";

const ROLE_OPTIONS = DEMO_ROLES.map(({ value, label }) => ({ value, label }));
const areaOf = (id) => DEMO_ROLES.find((r) => r.value === id)?.area;

/**
 * Demo bar (UI only): the page state (live / new account / loading / error)
 * and the role you see the app as. A role from another area (agency → client
 * → super admin) opens that area's home.
 */
export default function DemoStateSwitcher() {
  const router = useRouter();
  const scenario = useDemoScenario();
  const setScenario = useDemoScenarioStore((s) => s.setScenario);
  const userId = useDemoSession((s) => s.userId);
  const setUserId = useDemoSession((s) => s.setUserId);

  function changeRole(id) {
    const leaving = areaOf(userId) !== areaOf(id);
    setUserId(id);
    if (leaving) router.push(homePath(userFor(id)));
  }

  return (
    <div className={`bm_glass ${styles.bar}`} data-scenario={scenario}>
      <span className={styles.tag}>Demo</span>
      <Select label="Demo state" value={scenario} onChange={setScenario} options={DEMO_SCENARIOS} />
      <Select label="Role" value={userId} onChange={changeRole} options={ROLE_OPTIONS} />
    </div>
  );
}
