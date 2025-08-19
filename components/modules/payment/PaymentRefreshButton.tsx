
"use client";

import { Button } from "@/components/ui/button";
import { usePayment } from "@/hooks/usePayment";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

export function PaymentRefreshButton() {
  const { checkPaymentStatus } = usePayment();

  const handleRefresh = () => {
    checkPaymentStatus.mutate(undefined, {
      onSuccess: () => {
        toast.success("Statut de paiement mis à jour");
      },
      onError: (error) => {
        console.error("Erreur lors de la mise à jour:", error);
        toast.error("Erreur lors de la mise à jour du statut");
      }
    });
  };

  return (
    <Button 
      onClick={handleRefresh} 
      variant="outline" 
      size="sm"
      disabled={checkPaymentStatus.isPending}
      className="w-full"
    >
      <RefreshCw className={`h-4 w-4 mr-2 ${checkPaymentStatus.isPending ? 'animate-spin' : ''}`} />
      {checkPaymentStatus.isPending ? "Mise à jour..." : "Actualiser le statut"}
    </Button>
  );
}
