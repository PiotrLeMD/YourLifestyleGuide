import { cn } from "@/utils/cn";
import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-xl border border-ll-gray-light bg-ll-white px-4 py-2 text-sm text-ll-navy placeholder:text-ll-muted/70 transition-colors focus-visible:border-ll-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ll-soft-blue disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
