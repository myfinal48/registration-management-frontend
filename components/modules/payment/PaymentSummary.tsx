
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { usePayment } from "@/hooks/usePayment";
import { formatCurrency } from "@/lib/utils";
import { RegistrationFee } from "@/types";
import { Loader2 } from "lucide-react";

interface PaymentSummaryProps {
  applicationStatus?: string;
  onProceedToPayment: () => void;
}

export function PaymentSummary({ applicationStatus = "PENDING", onProceedToPayment }: PaymentSummaryProps) {
  const { registrationFee, isLoadingFee, isRedirecting, createPaymentSession } = usePayment();

  const handleProceedToPayment = () => {
    if (applicationStatus !== "APPROVED") {
      return;
    }
    
    onProceedToPayment();
  };

  const isPaymentDisabled = applicationStatus !== "APPROVED" || isRedirecting;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Récapitulatif de paiement</CardTitle>
        <CardDescription>Frais d'inscription à régler pour finaliser votre candidature</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoadingFee ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Frais d'inscriptions</span>
              <span className="font-semibold">
                {registrationFee ? formatCurrency(registrationFee.amount, registrationFee.currency) : "Chargement..."}
              </span>
            </div>
            
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center font-bold">
                <span>Total à payer</span>
                <span>
                  {registrationFee ? formatCurrency(registrationFee.amount, registrationFee.currency) : "Chargement..."}
                </span>
              </div>
            </div>

            <Card>
              <CardContent className="p-3">
                <h4 className="font-medium mb-1">Statut de la candidature</h4>
                <div className="flex items-center">
                  <div className={`h-2 w-2 rounded-full mr-2 ${
                    applicationStatus === "APPROVED" ? "bg-green-500" : "bg-yellow-500"
                  }`} />
                  <span className="text-sm">
                    {applicationStatus === "APPROVED" 
                      ? "Approuvée - Prêt pour le paiement" 
                      : "En attente d'approbation"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={handleProceedToPayment}
          disabled={isPaymentDisabled}
        >
          {isRedirecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirection...
            </>
          ) : (
            "Procéder au paiement"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
