import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

type ProgressBarProps = {
  currentStep: number;
  totalSteps: number;
  labels: string[];
};

export function ProgressBar({
  currentStep,
  totalSteps,
  labels,
}: ProgressBarProps) {
  const progress = totalSteps > 1 ? ((currentStep - 1) / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="w-full space-y-4 rounded-2xl border border-ll-muted/30 bg-ll-white p-5 shadow-card">
      <div className="flex items-start">
        {labels.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const isLast = index === labels.length - 1;

          return (
            <div
              key={label}
              className={cn("flex flex-1 items-center", !isLast && "pr-0")}
            >
              <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all",
                    isActive &&
                      "bg-ll-blue-dark text-ll-white ring-4 ring-ll-soft-blue",
                    isCompleted && "bg-ll-navy text-ll-white",
                    !isActive &&
                      !isCompleted &&
                      "border-2 border-ll-muted bg-ll-white text-ll-navy",
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                  ) : (
                    stepNumber
                  )}
                </span>
                <span
                  className={cn(
                    "hidden max-w-[7rem] text-center text-xs leading-tight sm:block sm:max-w-none sm:text-sm",
                    isActive && "font-semibold text-ll-navy",
                    isCompleted && "font-medium text-ll-navy/80",
                    !isActive && !isCompleted && "text-ll-muted",
                  )}
                >
                  {label}
                </span>
              </div>

              {!isLast && (
                <div
                  className="mx-1 mb-6 hidden h-0.5 flex-1 sm:mb-7 sm:block"
                  aria-hidden
                >
                  <div className="h-full w-full rounded-full bg-ll-gray-light">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isCompleted ? "w-full bg-ll-navy" : "w-0 bg-ll-navy",
                      )}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-ll-gray-light">
        <div
          className="h-full rounded-full bg-ll-blue-dark transition-all duration-500 ease-out"
          style={{ width: `${Math.max(progress, currentStep > 0 ? 8 : 0)}%` }}
        />
      </div>

      <p className="text-center text-sm font-semibold text-ll-navy sm:hidden">
        Krok {currentStep}: {labels[currentStep - 1]}
      </p>
    </div>
  );
}
