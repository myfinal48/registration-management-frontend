"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Receipt, BarChart3, History } from "lucide-react"
import Link from "next/link"
import { usePaymentManager } from "@/hooks/usePaymentManager"
import { useMyApplications } from "@/hooks/useApplication"
import { formatCurrency } from "@/lib/utils"
import { getApplicationStatus, getCurrentApplication } from "@/lib/applicationUtils"
import { PaymentSuccessDetails } from "@/components/modules/payment"
import { SubmitButton } from "@/components/global/submit-button"
import { CreditCard } from "lucide-react"
import { usePayment } from "@/hooks/usePayment"
import { toast } from "sonner"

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

export function CandidateDashboard() {
    const { registrationFee, isLoadingFee, hasCompletedPayment, hasPendingPayment } = usePaymentManager();
    const { data: applications } = useMyApplications();
    const currentApplication = getCurrentApplication(applications);
    const { isApproved } = getApplicationStatus(currentApplication);
    
    const amount = registrationFee?.amount || 0;
    const currency = registrationFee?.currency || "XAF";
    
    const getStatusText = (status: string | undefined) => {
        switch (status) {
            case 'APPROVED': return 'Approuvé';
            case 'SUBMITTED': return 'Soumis';
            case 'PENDING': return 'En attente';
            case 'REJECTED': return 'Rejeté';
            case 'IN_PROGRESS': return 'En cours';
            case 'PAID': return 'Payé';
            default: return 'Non soumis';
        }
    };
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Tableau de bord Candidat</h1>
                <p className="text-muted-foreground">Suivez vos dossiers, téléversez vos documents et consultez l&apos;avancement de votre candidature.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Mes dossiers</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{applications?.length || 0}</div>
                        <p className="text-xs text-muted-foreground">Actifs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Statut</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{getStatusText(currentApplication?.applicationStatus)}</div>
                        <p className="text-xs text-muted-foreground">Dernière mise à jour : aujourd&apos;hui</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Paiements</CardTitle>
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {hasCompletedPayment ? "Payé" : "Non payé"}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {hasCompletedPayment ? "Paiement effectué" : 
                             isApproved ? "Paiement requis" : "En attente d'approbation"}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-8 md:grid-cols-1 mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>{"Frais d'inscription"}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Montant</span>
                            <span className="font-semibold">
                                {isLoadingFee ? "Chargement..." : formatCurrency(amount, currency)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Statut</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                hasCompletedPayment ? 'bg-green-100 text-green-800' : 
                                hasPendingPayment ? 'bg-yellow-100 text-yellow-800' : 
                                'bg-gray-100 text-gray-800'
                            }`}>
                                {hasCompletedPayment ? 'Paiement effectué' : 
                                 hasPendingPayment ? 'Paiement en cours' : 
                                 'En attente de paiement'}
                            </span>
                        </div>
                        
                        <div className="pt-4 flex flex-col gap-2">
                            {!hasCompletedPayment && isApproved && (
                                <PaymentButtonReplacement />
                            )}
                            {!isApproved && (
                                <p className="text-xs text-muted-foreground text-center">
                                    Votre candidature doit être approuvée pour procéder au paiement
                                </p>
                            )}
                            {hasCompletedPayment && (
                                <div className="space-y-2">
                                    <p className="text-xs text-green-600 text-center font-medium">
                                        Paiement effectué avec succès
                                    </p>
                                    <PaymentSuccessDetails />
                                </div>
                            )}
                            <Button asChild variant="outline" className="w-full">
                                <Link href="/dashboard/history">
                                    <History className="mr-2 h-4 w-4" />
                                    Historique
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
                
            </div>
        </div>
    )
} 