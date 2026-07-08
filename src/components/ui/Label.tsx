import { cn } from "@/utils/cn";
import { LabelHTMLAttributes } from "react";

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-sm font-medium text-ll-navy", className)}
      {...props}
    />
  );
}
