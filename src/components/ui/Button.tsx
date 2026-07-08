import { cn } from "@/utils/cn";
import { ButtonHTMLAttributes, forwardRef } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "accent";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ll-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          variant === "primary" &&
            "bg-ll-blue-dark text-ll-white shadow-sm hover:bg-ll-blue hover:shadow-md",
          variant === "accent" &&
            "bg-ll-red text-ll-white shadow-sm hover:opacity-90",
          variant === "secondary" &&
            "bg-ll-soft-blue text-ll-navy hover:bg-ll-light-blue",
          variant === "outline" &&
            "border border-ll-muted/40 bg-ll-white text-ll-navy hover:border-ll-blue hover:bg-ll-soft-blue/50",
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
