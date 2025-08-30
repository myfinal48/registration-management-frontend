
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePayment } from "@/hooks/usePayment";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export function PaymentStatusChecker() {
  const { checkPaymentStatus } = usePayment();

  const handleCheckStatus = () => {
    checkPaymentStatus.mutate(undefined, {
      onSuccess: () => {
        toast.success("Statut de paiement mis à jour");
      },
      onError: (error) => {
        console.error("Erreur lors de la vérification du statut:", error);
        toast.error("Erreur lors de la vérification du statut de paiement");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Vérification du statut de paiement
          <Button
            variant="outline"
            size="sm"
            onClick={handleCheckStatus}
            disabled={checkPaymentStatus.isPending}
          >
            {checkPaymentStatus.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-sm text-muted-foreground mb-2">Cliquez sur le bouton pour vérifier le statut</p>
            <p className="text-xs text-muted-foreground">
              Utilise l'endpoint <code>/api/v1/payment/status</code>
            </p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
