
"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDetailDTO } from "@/types";
import { CalendarIcon, CreditCard, User } from "lucide-react";

interface PaymentDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  payment: PaymentDetailDTO;
}

export function PaymentDetailsDialog({ isOpen, onClose, payment }: PaymentDetailsDialogProps) {
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Complété";
      case "PENDING":
        return "En attente";
      case "CANCELLED":
        return "Annulé";
      default:
        return status;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Détails du paiement</DialogTitle>
          <DialogDescription>
            Informations complètes sur la transaction #{payment.id}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Statut</span>
            <Badge className={getStatusBadgeClass(payment.status)}>
              {getStatusText(payment.status)}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Détails de la transaction</h4>
            <Card>
              <CardContent className="p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">Montant</span>
                <span className="font-semibold">{formatCurrency(payment.amount, payment.currency)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Date de création</span>
                <span className="text-sm">{formatDate(payment.createdDate)}</span>
              </div>
              {payment.paidDate && (
                <div className="flex justify-between items-center">
                  <span className="text-sm">Date de paiement</span>
                  <span className="text-sm">{formatDate(payment.paidDate)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-sm">ID Session Stripe</span>
                <Badge variant="outline" className="font-mono text-xs">{payment.stripeSessionId}</Badge>
              </div>
              </CardContent>
            </Card>
          </div>
          
          {payment.userInfo && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Informations utilisateur</h4>
              <Card>
                <CardContent className="p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Nom</span>
                  <span>{`${payment.userInfo.firstName} ${payment.userInfo.lastName}`}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Email</span>
                  <span>{payment.userInfo.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Téléphone</span>
                  <span>{payment.userInfo.phone}</span>
                </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button onClick={onClose}>Fermer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
