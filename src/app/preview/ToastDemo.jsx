"use client";

import { toast } from "sonner";
import Button from "@/components/ui/Button/Button";

export default function ToastDemo() {
  return (
    <Button
      variant="secondary"
      onClick={() => toast.success("Funds added", { description: "$2,000 will arrive in 1–2 business days." })}
    >
      Show toast
    </Button>
  );
}
