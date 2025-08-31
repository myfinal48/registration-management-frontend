
"use client";

import { SubmitButton } from "@/components/global/submit-button";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { usePayment } from "@/hooks/usePayment";
import { useMyApplications } from "@/hooks/useApplication";
import { getApplicationStatus, getCurrentApplication } from "@/lib/applicationUtils";
import { formatCurrency } from "@/lib/utils";
import { Loader2, AlertCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PaymentButtonReplacementProps {
  amount: number;
}

function PaymentButtonReplacement({ amount }: PaymentButtonReplacementProps) {
  const { registrationFee, createPaymentSessionWithAmount, isRedirecting } = usePayment();
  
  const currency = registrationFee?.currency || "XAF";
  const isLoading = isRedirecting || createPaymentSessionWithAmount.isPending;

  const handlePayment = () => {
    if (!amount) {
      toast.error("Montant de paiement non disponible");
      return;
    }
    createPaymentSessionWithAmount.mutate(amount);
  };

  return (
    <SubmitButton
      onClick={handlePayment}
      loading={isLoading}
      disabled={!amount}
      label={`Payer ${formatCurrency(amount, currency)}`}
      loadingText="Redirection..."
      className="w-full"
    >
      <CreditCard className="mr-2 h-4 w-4" />
      Payer {formatCurrency(amount, currency)}
    </SubmitButton>
  );
}

export function CheckoutModule() {
  const { data: session } = useSession();
  const { registrationFee, isLoadingFee } = usePayment();
  const { data: applications, isLoading: isLoadingStatus } = useMyApplications();
  const currentApplication = getCurrentApplication(applications);
  const { isApproved } = getApplicationStatus(currentApplication);
  
  const currency = registrationFee?.currency || "XAF";
  const amount = registrationFee?.amount || 0;
  const isPending = isLoadingStatus || isLoadingFee;

  if (isPending) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Finaliser le paiement</h1>
        <p className="text-muted-foreground">
          {"Procédez au paiement des frais d'inscription"}
        </p>
      </div>

      {!isApproved && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Paiement non disponible</AlertTitle>
          <AlertDescription>
            {"Vous devez soumettre une candidature et qu'elle soit approuvée pour pouvoir procéder au paiement."}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Récapitulatif</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Candidat</span>
            <span>{`${session?.user?.firstName || ''} ${session?.user?.lastName || ''}`}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Email</span>
            <span>{session?.user?.email || ''}</span>
          </div>
          
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{"Frais d'inscription"}</span>
              <span className="font-semibold">{formatCurrency(amount, currency)}</span>
            </div>
          </div>
          
          <div className="border-t pt-4">
            <div className="flex justify-between items-center font-bold text-lg">
              <span>Total à payer</span>
              <span>{formatCurrency(amount, currency)}</span>
            </div>
          </div>

          <div className="mt-6">
            <PaymentButtonReplacement amount={amount} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
