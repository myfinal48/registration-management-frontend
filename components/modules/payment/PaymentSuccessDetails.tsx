
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, RefreshCw, Eye } from "lucide-react";
import { usePaymentManager } from "@/hooks/usePaymentManager";
import { formatCurrency, formatDate } from "@/lib/utils";

export function PaymentSuccessDetails() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentPayment, isLoadingCurrentPayment, refreshPaymentData } = usePaymentManager();

  if (!currentPayment || currentPayment.status !== 'COMPLETED') {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Eye className="h-4 w-4 mr-2" />
          Voir détails du paiement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
            Paiement effectué
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Félicitations ! Votre paiement a été effectué avec succès.
            </AlertDescription>
          </Alert>

          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Statut:</span>
                <Badge className="bg-green-100 text-green-800">
                  Paiement effectué
                </Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Montant:</span>
                <span className="font-semibold">
                  {formatCurrency(currentPayment.amount, currentPayment.currency)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Date de création:</span>
                <span className="text-sm">
                  {formatDate(currentPayment.createdDate)}
                </span>
              </div>
              
              {currentPayment.paidDate && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Date de paiement:</span>
                  <span className="text-sm">
                    {formatDate(currentPayment.paidDate)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Button 
            onClick={refreshPaymentData} 
            variant="outline" 
            size="sm"
            className="w-full"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser le statut
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
