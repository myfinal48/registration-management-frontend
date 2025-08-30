
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Loader2 } from "lucide-react";
import { usePaymentManager } from "@/hooks/usePaymentManager";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO, PaymentDetailDTO } from "@/types";
import { toast } from "sonner";

const STATUS_CONFIG = {
  COMPLETED: {
    variant: "default" as const,
    className: "bg-green-100 text-green-800",
    text: "Complété"
  },
  PENDING: {
    variant: "secondary" as const,
    className: "bg-yellow-100 text-yellow-800",
    text: "En attente"
  },
  CANCELLED: {
    variant: "destructive" as const,
    className: "bg-red-100 text-red-800",
    text: "Annulé"
  }
};

export function PaymentHistoryPage() {
  const { paymentHistory, isLoadingHistory, getPaymentDetails, isGettingDetails, paymentDetails } = usePaymentManager();
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [currentDetails, setCurrentDetails] = useState<PaymentDetailDTO | null>(null);

  const handleViewDetails = (paymentId: number) => {
    setSelectedPaymentId(paymentId);
    getPaymentDetails(paymentId, {
      onSuccess: (details) => {
        setCurrentDetails(details);
        setIsDetailsOpen(true);
      },
      onError: (error) => {
        console.error('Erreur lors de la récupération des détails:', error);
        toast.error("Erreur lors de la récupération des détails du paiement");
      }
    });
  };

  const getStatusConfig = (status: string) => {
    const normalizedStatus = status.toUpperCase() as keyof typeof STATUS_CONFIG;
    return STATUS_CONFIG[normalizedStatus] || {
      variant: "outline" as const,
      className: "bg-gray-100 text-gray-800",
      text: status
    };
  };

  if (isLoadingHistory) {
    return (
      <div className="space-y-4">
        <div className="mb-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Historique des paiements</h1>
        <p className="text-muted-foreground">
          Consultez l'historique de tous vos paiements effectués
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>
            Liste complète de vos transactions de paiement
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!paymentHistory || paymentHistory.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun paiement trouvé</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentHistory.map((payment: PaymentDTO) => {
                  const statusConfig = getStatusConfig(payment.status);
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">#{payment.id}</TableCell>
                      <TableCell>{formatDate(payment.createdDate)}</TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(payment.amount, payment.currency)}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={statusConfig.variant}
                          className={statusConfig.className}
                        >
                          {statusConfig.text}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleViewDetails(payment.id)}
                          disabled={isGettingDetails && selectedPaymentId === payment.id}
                        >
                          {isGettingDetails && selectedPaymentId === payment.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                          <span className="sr-only">Voir les détails</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {currentDetails && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Détails du paiement</DialogTitle>
              <DialogDescription>
                Informations complètes sur la transaction #{currentDetails.id}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Statut</span>
                <Badge className={getStatusConfig(currentDetails.status).className}>
                  {getStatusConfig(currentDetails.status).text}
                </Badge>
              </div>
              
              <Card>
                <CardContent className="p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Montant</span>
                    <span className="font-semibold">
                      {formatCurrency(currentDetails.amount, currentDetails.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Date de création</span>
                    <span className="text-sm">{formatDate(currentDetails.createdDate)}</span>
                  </div>
                  {currentDetails.paidDate && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Date de paiement</span>
                      <span className="text-sm">{formatDate(currentDetails.paidDate)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm">ID Session Stripe</span>
                    <Badge variant="outline" className="font-mono text-xs">
                      {currentDetails.stripeSessionId}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              
              {currentDetails.userInfo && (
                <Card>
                  <CardContent className="p-3 space-y-2">
                    <h4 className="text-sm font-medium">Informations utilisateur</h4>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Nom</span>
                      <span>{`${currentDetails.userInfo.firstName} ${currentDetails.userInfo.lastName}`}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Email</span>
                      <span>{currentDetails.userInfo.email}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Téléphone</span>
                      <span>{currentDetails.userInfo.phone}</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
