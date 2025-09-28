"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useHistoryData } from "@/hooks/useHistoryData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO } from "@/types/payment";
import { DataTable } from "./data-table";
import { createColumns } from "./columns";

export function HistoryModule() {
  const { paymentHistory, sessions, majors, applications, isLoading } = useHistoryData();
  const { data: session } = useSession();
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

  const getCurrentApplication = () => {
    if (!applications || applications.length === 0) return null;
    return applications[0];
  };

  const getPrimaryMajor = () => {
    const application = getCurrentApplication();
    if (!application || !majors) return null;
    return majors.find((major: { id: number; name: string }) => major.id === application.primaryMajorId);
  };

  const getCurrentSession = () => {
    const application = getCurrentApplication();
    if (!application || !sessions) return null;
    return sessions.find((session: { id: number; name: string }) => session.id === application.sessionId);
  };

  const getCandidateName = () => {
    const app = getCurrentApplication();
    if (app?.user?.firstName && app?.user?.lastName) {
      return `${app.user.firstName} ${app.user.lastName}`;
    }
    if (session?.user?.firstName && session?.user?.lastName) {
      return `${session.user.firstName} ${session.user.lastName}`;
    }
    return session?.user?.name || "Candidat";
  };

  const columns = createColumns(handleViewDetails, () => getCandidateName());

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
          Consultez l&apos;historique complet de vos transactions de paiement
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

              <Separator />
              <div className="space-y-2">
                <h4 className="font-medium">Informations du candidat</h4>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>Nom complet:</span>
                    <span>
                      {getCurrentApplication()?.user?.firstName && getCurrentApplication()?.user?.lastName
                        ? `${getCurrentApplication()?.user?.firstName} ${getCurrentApplication()?.user?.lastName}`
                        : session?.user?.firstName && session?.user?.lastName
                        ? `${session.user.firstName} ${session.user.lastName}`
                        : 'Non disponible'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Email:</span>
                    <span>
                      {getCurrentApplication()?.user?.email || session?.user?.email || 'Non disponible'}
                    </span>
                  </div>
                </div>
              </div>

              {getPrimaryMajor() && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Filière choisie</h4>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Filière principale:</span>
                        <span>{getPrimaryMajor()?.name} ({getPrimaryMajor()?.code})</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {getCurrentSession() && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Session d&apos;inscription</h4>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Nom de la session:</span>
                        <span>{getCurrentSession()?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Année:</span>
                        <span>{getCurrentSession()?.year}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frais d&apos;inscription:</span>
                        <span>{formatCurrency(getCurrentSession()?.registrationFee, 'XAF')}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}