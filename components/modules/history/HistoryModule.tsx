"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, MoreHorizontal, Download } from "lucide-react";
import { useHistoryData } from "@/hooks/useHistoryData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO } from "@/types";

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

export function HistoryModule() {
  const { paymentHistory, sessions, majors, applications, isLoading } = useHistoryData();
  const [selectedPayment, setSelectedPayment] = useState<PaymentDTO | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleViewDetails = (payment: PaymentDTO) => {
    setSelectedPayment(payment);
    setIsDetailsOpen(true);
  };

  const getStatusConfig = (status: string) => {
    const normalizedStatus = status.toUpperCase() as keyof typeof STATUS_CONFIG;
    return STATUS_CONFIG[normalizedStatus] || {
      variant: "outline" as const,
      className: "bg-gray-100 text-gray-800",
      text: status
    };
  };

  const getCurrentApplication = () => {
    if (!applications || applications.length === 0) return null;
    return applications[0];
  };

  const getPrimaryMajor = () => {
    const application = getCurrentApplication();
    if (!application || !majors) return null;
    return majors.find((major: any) => major.id === application.primaryMajorId);
  };

  const getSecondaryMajor = () => {
    const application = getCurrentApplication();
    if (!application || !majors) return null;
    return majors.find((major: any) => major.id === application.secondaryMajorId);
  };

  const getCurrentSession = () => {
    const application = getCurrentApplication();
    if (!application || !sessions) return null;
    return sessions.find((session: any) => session.id === application.sessionId);
  };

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
            Liste complète de vos transactions avec détails complets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-[600px] overflow-y-auto">
            {!paymentHistory || paymentHistory.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Aucun paiement trouvé</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date de paiement</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentHistory.map((payment: PaymentDTO) => {
                    const statusConfig = getStatusConfig(payment.status);
                    return (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">#{payment.id}</TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(payment.amount, payment.currency.toUpperCase())}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={statusConfig.variant}
                            className={statusConfig.className}
                          >
                            {statusConfig.text}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {payment.paidDate ? formatDate(payment.paidDate) : 'Non payé'}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewDetails(payment)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Voir détails
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Download className="mr-2 h-4 w-4" />
                                Télécharger facture
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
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

              {getCurrentApplication() && (
                <div className="space-y-2">
                  <h4 className="font-medium">Application associée</h4>
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span>ID Application:</span>
                      <span>#{getCurrentApplication()?.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Statut:</span>
                      <Badge variant="outline">{getCurrentApplication()?.applicationStatus}</Badge>
                    </div>
                    {getCurrentApplication()?.submissionDate && (
                      <div className="flex justify-between">
                        <span>Date de soumission:</span>
                        <span>{formatDate(getCurrentApplication()?.submissionDate)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {getCurrentSession() && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Session</h4>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Nom:</span>
                        <span>{getCurrentSession()?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Année:</span>
                        <span>{getCurrentSession()?.year}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frais d'inscription:</span>
                        <span>{formatCurrency(getCurrentSession()?.registrationFee, 'XAF')}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {(getPrimaryMajor() || getSecondaryMajor()) && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium">Filières</h4>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      {getPrimaryMajor() && (
                        <div className="flex justify-between">
                          <span>Filière principale:</span>
                          <span>{getPrimaryMajor()?.name} ({getPrimaryMajor()?.code})</span>
                        </div>
                      )}
                      {getSecondaryMajor() && (
                        <div className="flex justify-between">
                          <span>Filière secondaire:</span>
                          <span>{getSecondaryMajor()?.name} ({getSecondaryMajor()?.code})</span>
                        </div>
                      )}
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