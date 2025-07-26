import { cn } from "@/lib/utils";
import { Loader2, LucideIcon } from "lucide-react";

interface LoadingContentProps {
  className?: string;
  icon?: LucideIcon;
  loadingText?: string;
}

export const LoadingContent = ({ className, loadingText = "Chargement...", icon: Icon = Loader2 }: LoadingContentProps) => {
  return (
    <div className={cn("min-h-[120px] flex flex-col items-center justify-center w-full", className)}>
      <div className="flex items-center justify-center mb-2">
        <Icon className="h-7 w-7 text-blue-500 animate-spin" />
      </div>
      <p className="text-gray-600 text-sm">{loadingText}</p>
    </div>
  );
};