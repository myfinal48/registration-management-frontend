
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { usePayment } from "@/hooks/usePayment";

export function PaymentSuccessModule() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");
  const { checkPaymentStatus, triggerStripeWebhook } = usePayment();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        router.push("/payment");
        return;
      }

      // Déclencher le webhook Stripe manuellement
      await triggerStripeWebhook.mutateAsync(sessionId);
      
      // Attendre un peu puis vérifier le statut
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Vérifier le statut plusieurs fois
      for (let i = 0; i < 3; i++) {
        await checkPaymentStatus.mutateAsync();
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      setIsVerifying(false);
    };

    const timer = setTimeout(verifyPayment, 1000);
    return () => clearTimeout(timer);
  }, [sessionId, checkPaymentStatus, triggerStripeWebhook, router]);

  if (isVerifying) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Vérification du paiement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-8">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-green-700">Paiement réussi !</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p>Votre paiement a été traité avec succès.</p>
          <p className="text-xs text-muted-foreground break-all leading-relaxed">
            <span className="font-medium">Session ID:</span>{" "}
            <span className="font-mono break-all">{sessionId}</span>
          </p>
          <div className="space-y-2">
            <Button 
              onClick={() => router.push(`/payment/confirmation?session_id=${sessionId}`)} 
              className="w-full"
            >
              Voir le statut de paiement
            </Button>
            <Button 
              onClick={() => router.push("/dashboard")} 
              variant="outline" 
              className="w-full"
            >
              Retour au tableau de bord
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
