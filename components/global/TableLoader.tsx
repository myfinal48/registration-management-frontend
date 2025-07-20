import { LoaderCircle } from "lucide-react";

export function TableLoader({ message = "Chargement..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <LoaderCircle className="h-6 w-6 animate-spin mb-2 text-muted-foreground" />
      <span className="text-muted-foreground text-sm">{message}</span>
    </div>
  );
} 