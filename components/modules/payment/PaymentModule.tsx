
"use client";

import { Loader2, AlertCircle } from "lucide-react";
import { PaymentStatusCard } from "./PaymentStatusCard";
import { SubmitButton } from "@/components/global/submit-button";
import { usePayment } from "@/hooks/usePayment";
import { CreditCard } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { PaymentSuccessDetails } from "./PaymentSuccessDetails";
import { usePaymentData } from "@/hooks/usePaymentData";
import { usePaymentManager } from "@/hooks/usePaymentManager";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

function PaymentButtonReplacement() {
  const { registrationFee, createPaymentSessionWithAmount, isRedirecting } = usePayment();
  
  const paymentAmount = registrationFee?.amount;
  const currency = registrationFee?.currency || "XAF";
  const isLoading = isRedirecting || createPaymentSessionWithAmount.isPending;

  const handlePayment = () => {
    if (!paymentAmount) {
      toast.error("Montant de paiement non disponible");
      return;
    }
    createPaymentSessionWithAmount.mutate(paymentAmount);
  };

  return (
    <SubmitButton
      onClick={handlePayment}
      loading={isLoading}
      disabled={!paymentAmount}
      label={paymentAmount ? `Payer ${formatCurrency(paymentAmount, currency)}` : "Payer"}
      loadingText="Redirection..."
      className="w-full"
    >
      <CreditCard className="mr-2 h-4 w-4" />
      {paymentAmount ? `Payer ${formatCurrency(paymentAmount, currency)}` : "Payer"}
    </SubmitButton>
  );
}

export function PaymentModule() {
  const { isApproved, isLoading: isLoadingData } = usePaymentData();
  const { 
    currentPayment, 
    hasCompletedPayment, 
    hasPendingPayment,
    isLoading: isLoadingPayment,
    refreshPaymentData
  } = usePaymentManager();
  
  const isLoading = isLoadingData || isLoadingPayment;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Paiement des frais d'inscription</h1>
        <p className="text-muted-foreground">
          Consultez vos informations de paiement et effectuez le règlement des frais d'inscription
        </p>
      </div>

      {!isApproved && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Paiement non disponible</AlertTitle>
          <AlertDescription>
            Vous devez soumettre une candidature et qu'elle soit approuvée pour pouvoir procéder au paiement.
          </AlertDescription>
        </Alert>
      )}

      {isApproved && (
        <>
          <PaymentStatusCard 
            payment={currentPayment}
            isLoading={isLoadingPayment}
            onRefresh={refreshPaymentData}
          />
          
          <Separator />
          
          {!hasCompletedPayment && (
            <Card>
              <CardHeader>
                <CardTitle>Effectuer le paiement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {hasPendingPayment && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Paiement en cours</AlertTitle>
                      <AlertDescription>
                        Un paiement est déjà en cours de traitement. Veuillez patienter ou contacter l'administration si le problème persiste.
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {!hasPendingPayment && (
                    <>
                      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                        <h3 className="font-medium text-blue-900 mb-2">Informations importantes</h3>
                        <ul className="text-sm text-blue-800 space-y-1">
                          <li>• Le paiement se fait via Stripe (carte bancaire sécurisée)</li>
                          <li>• Vous recevrez une confirmation par email après le paiement</li>
                          <li>• En cas de problème, contactez l'administration</li>
                        </ul>
                      </div>
                      
                      <PaymentButtonReplacement />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          
          {hasCompletedPayment && (
            <Card>
              <CardHeader>
                <CardTitle>Paiement effectué</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Votre paiement a été effectué avec succès. Aucun paiement supplémentaire n'est requis.
                  </AlertDescription>
                </Alert>
                <PaymentSuccessDetails />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
