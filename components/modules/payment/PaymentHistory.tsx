
"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePayment } from "@/hooks/usePayment";
import { usePaymentData } from "@/hooks/usePaymentData";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO, PaymentDetailDTO } from "@/types/payment";
import { Eye, Loader2, Search } from "lucide-react";
import { PaymentDetailsDialog } from "./PaymentDetailsDialog";

type PaymentStatus = "COMPLETED" | "PENDING" | "CANCELLED";

interface StatusConfig {
  variant: "default" | "secondary" | "destructive" | "outline";
  className: string;
  text: string;
}

const STATUS_CONFIG: Record<PaymentStatus, StatusConfig> = {
  COMPLETED: {
    variant: "default",
    className: "bg-green-100 text-green-800 hover:bg-green-200",
    text: "Complété"
  },
  PENDING: {
    variant: "secondary",
    className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
    text: "En attente"
  },
  CANCELLED: {
    variant: "destructive",
    className: "bg-red-100 text-red-800 hover:bg-red-200",
    text: "Annulé"
  }
};

export function PaymentHistory() {
  const { getPaymentDetails } = usePayment();
  const { tableData, paymentHistory, isLoading } = usePaymentData();
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetailDTO | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleViewDetails = (paymentId: number) => {
    setSelectedPaymentId(paymentId);
    
    getPaymentDetails.mutate(paymentId, {
      onSuccess: (details) => {
        setPaymentDetails(details);
        setIsDetailsOpen(true);
      }
    });
  };

  const filteredTableData = useMemo(() => 
    tableData.filter(item =>
      item.session.toLowerCase().includes(searchTerm.toLowerCase())
    ), [tableData, searchTerm]
  );

  const getStatusConfig = (status: string): StatusConfig => {
    const normalizedStatus = status.toUpperCase() as PaymentStatus;
    return STATUS_CONFIG[normalizedStatus] || {
      variant: "outline",
      className: "bg-gray-100 text-gray-800",
      text: status
    };
  };

  const LoadingSkeleton = () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-80" />
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Historique des paiements</h1>
        <p className="text-muted-foreground">
          Consultez l&apos;historique de tous vos paiements
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>Consultez tous vos paiements effectués</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher une session..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Session</TableHead>
                      <TableHead>Année</TableHead>
                      <TableHead>Filière</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Statut du paiement</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTableData.length > 0 ? (
                      filteredTableData.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{item.session}</TableCell>
                          <TableCell>{item.year}</TableCell>
                          <TableCell>{item.major}</TableCell>
                          <TableCell className="font-semibold">{item.amount}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={item.paymentStatus === "Payé" ? "default" : "secondary"}
                              className={item.paymentStatus === "Payé" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                            >
                              {item.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline">
                              Historique
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          Aucune donnée disponible.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {Array.isArray(paymentHistory) && paymentHistory.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-4">Détails des paiements</h3>
                  <div className="overflow-x-auto">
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
                              <TableCell className="font-medium">{payment.id}</TableCell>
                              <TableCell>{formatDate(payment.createdDate)}</TableCell>
                              <TableCell>{formatCurrency(payment.amount, payment.currency)}</TableCell>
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
                                  disabled={getPaymentDetails.isPending && selectedPaymentId === payment.id}
                                >
                                  {getPaymentDetails.isPending && selectedPaymentId === payment.id ? (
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
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {paymentDetails && (
        <PaymentDetailsDialog 
          isOpen={isDetailsOpen} 
          onClose={() => setIsDetailsOpen(false)} 
          payment={paymentDetails} 
        />
      )}
    </div>
  );
}
