"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { IconLogout } from "@/components/icons";
import { signOut } from "@/lib/auth/client";

export default function SignOutButton({ className }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    const { error } = await signOut();
    if (error) {
      setPending(false);
      toast.error("Couldn't sign out", { description: "Please try again." });
      return;
    }
    // Phase 2: /login exists from then on.
    router.replace("/login");
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleSignOut}
      disabled={pending}
      aria-label="Sign out"
      title="Sign out"
    >
      <IconLogout size={18} />
    </button>
  );
}
