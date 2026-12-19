"use client";

import { useState } from "react";
import { toast } from "sonner";
import { IconCheck, IconCopy } from "@/components/icons";

/**
 * Copies `value` to the clipboard; the icon turns into a check for a moment.
 * `value` may be an async function (e.g. a secret fetched only on copy); it
 * returns null when there is nothing to copy (it shows its own error).
 */
export default function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      const text = typeof value === "function" ? await value() : value;
      if (text == null) return;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Couldn't copy", { description: "Select the text and copy it manually." });
    }
  }

  return (
    <button
      type="button"
      className="grid size-8 shrink-0 place-items-center rounded-sm bg-[color-mix(in_oklab,var(--text)_4%,transparent)] text-muted transition-[color,background-color] duration-200 ease-[ease] hover:bg-[color-mix(in_oklab,var(--text)_10%,transparent)] hover:text-fg"
      onClick={copy}
      aria-label={`Copy ${label}`}
    >
      {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
    </button>
  );
}
