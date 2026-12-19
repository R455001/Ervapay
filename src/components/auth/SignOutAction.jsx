"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";
import { signOut } from "@/lib/auth/client";

/** A full "Sign out" button (the sidebar has its own icon-only one). */
export default function SignOutAction({ children = "Sign out", ...props }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handle() {
    setPending(true);
    const { error } = await signOut();
    if (error) {
      setPending(false);
      toast.error("Couldn't sign out", { description: "Please try again." });
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button {...props} loading={pending} onClick={handle}>
      {children}
    </Button>
  );
}
