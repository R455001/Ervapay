import { cn } from "@/lib/utils/cn";
import { INPUT_CLASSES } from "../TextInput/TextInput";

/** Multi-line text in the same glass style as TextInput. Works with RHF `register`. */
export default function TextArea({ className, ref, rows = 5, ...props }) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(INPUT_CLASSES, "h-auto min-h-[120px] resize-y px-[14px] py-3 leading-normal", className)}
      {...props}
    />
  );
}
