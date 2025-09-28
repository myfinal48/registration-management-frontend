import * as React from "react";

type LoadingSpinnerProps = {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
  className?: string;
};

const sizeMap = {
  sm: "h-5 w-5",
  md: "h-8 w-8",
  lg: "h-12 w-12",
} as const;

export function LoadingSpinner({
  message = "Chargement...",
  size = "md",
  fullScreen = false,
  className = "",
}: LoadingSpinnerProps) {
  const spinnerSize = sizeMap[size] || sizeMap.md;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={[
        "flex items-center justify-center",
        fullScreen ? "min-h-[40vh]" : "p-6",
        className,
      ].join(" ")}
    >
      <div className="relative flex items-center gap-3">
        <span
          className={[
            "inline-block animate-spin rounded-full border-4 border-muted-foreground/20 border-t-transparent",
            "text-primary",
            spinnerSize,
          ].join(" ")}
          style={{ borderTopColor: "currentColor" }}
        />
        {message && (
          <span className="text-sm text-muted-foreground">{message}</span>
        )}
      </div>
    </div>
  );
}