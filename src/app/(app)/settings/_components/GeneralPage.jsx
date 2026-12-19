"use client";

import { useCurrentUser } from "@/lib/demo/session";
import GeneralSettings from "./GeneralSettings";

export default function GeneralPage() {
  const user = useCurrentUser();
  return user && <GeneralSettings user={user} />;
}
