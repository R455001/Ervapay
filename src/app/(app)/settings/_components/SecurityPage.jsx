"use client";

import { securityPropsFor, useCurrentUser } from "@/lib/demo/session";
import SecuritySettings from "./SecuritySettings";

/** Settings → Security for whoever the demo user is (agency, client or staff). */
export default function SecurityPage() {
  const user = useCurrentUser();
  return <SecuritySettings {...securityPropsFor(user)} />;
}
