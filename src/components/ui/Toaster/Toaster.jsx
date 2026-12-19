"use client";

import { Toaster as Sonner } from "sonner";

/**
 * App-wide toast host. Use anywhere:
 *   import { toast } from "sonner";
 *   toast.success("Card frozen");  toast.error("Transfer failed");
 * Sonner runs unstyled — the look comes from the classes below.
 */
export default function Toaster() {
  return (
    <Sonner
      position="top-right"
      theme="dark"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[340px] items-start gap-3 rounded-md border border-l-[3px] border-line-strong bg-[color-mix(in_oklab,var(--surface)_90%,transparent)] p-4 text-fg shadow-[0_12px_32px_rgb(0_0_0/35%)] backdrop-blur-[var(--glass-blur)]",
          title: "text-14 font-semibold",
          description: "mt-[2px] text-12 text-muted",
          success: "border-l-success",
          error: "border-l-danger",
          warning: "border-l-warning",
          info: "border-l-info",
        },
      }}
    />
  );
}
