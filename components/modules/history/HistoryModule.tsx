"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useHistoryData } from "@/hooks/useHistoryData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO } from "@/types";
import { DataTable } from "./data-table";
import { createColumns } from "./columns";

export function HistoryModule() {
  const { paymentHistory, isLoading } = useHistoryData();
  const [selectedPayment, setSelectedPayment] = useState<PaymentDTO | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleViewDetails = (payment: PaymentDTO) => {
    setSelectedPayment(payment);
    setIsDetailsOpen(true);
  };

  const getStatusConfig = (status: string) => {
    const STATUS_CONFIG = {
      COMPLETED: { className: "bg-green-100 text-green-800", text: "Complété" },
      PENDING: { className: "bg-yellow-100 text-yellow-800", text: "En attente" },
      CANCELLED: { className: "bg-red-100 text-red-800", text: "Annulé" }
    };
    const normalizedStatus = status.toUpperCase() as keyof typeof STATUS_CONFIG;
    return STATUS_CONFIG[normalizedStatus] || { className: "bg-gray-100 text-gray-800", text: status };
  };

  const columns = createColumns(handleViewDetails);

  if (isLoading) {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Historique des paiements</h1>
        <p className="text-muted-foreground">
          Consultez l'historique complet de vos transactions de paiement
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>
            Liste complète de vos transactions avec fonctionnalités de tri et filtrage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={paymentHistory || []} />
        </CardContent>
      </Card>

      {selectedPayment && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Détails du paiement #{selectedPayment.id}</DialogTitle>
              <DialogDescription>
                Informations complètes sur cette transaction
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Montant</p>
                  <p className="text-lg font-semibold">
                    {formatCurrency(selectedPayment.amount, selectedPayment.currency.toUpperCase())}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Statut</p>
                  <Badge className={getStatusConfig(selectedPayment.status).className}>
                    {getStatusConfig(selectedPayment.status).text}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-medium">Informations de transaction</h4>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>ID Session Stripe:</span>
                    <code className="text-xs bg-muted px-1 rounded">
                      {selectedPayment.stripeSessionId}
                    </code>
                  </div>
                  <div className="flex justify-between">
                    <span>Date de création:</span>
                    <span>{formatDate(selectedPayment.createdDate)}</span>
                  </div>
                  {selectedPayment.paidDate && (
                    <div className="flex justify-between">
                      <span>Date de paiement:</span>
                      <span>{formatDate(selectedPayment.paidDate)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}