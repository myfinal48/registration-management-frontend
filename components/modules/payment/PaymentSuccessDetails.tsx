
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, RefreshCw, Eye } from "lucide-react";
import { usePaymentManager } from "@/hooks/usePaymentManager";
import { formatCurrency, formatDate } from "@/lib/utils";

export function PaymentSuccessDetails() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentPayment, refreshPaymentData } = usePaymentManager();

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
            <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
            Paiement effectué
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Alert className="bg-muted border">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertDescription className="text-muted-foreground">
              Félicitations ! Votre paiement a été effectué avec succès.
            </AlertDescription>
          </Alert>

          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">Statut:</span>
                <Badge className="bg-green-500/10 text-green-500 border border-green-500/20">
                  Paiement effectué
                </Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">Montant:</span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(currentPayment.amount, currentPayment.currency)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">Date de création:</span>
                <span className="text-sm text-foreground">
                  {formatDate(currentPayment.createdDate)}
                </span>
              </div>
              
              {currentPayment.paidDate && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-muted-foreground">Date de paiement:</span>
                  <span className="text-sm text-foreground">
                    {formatDate(currentPayment.paidDate)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          
        </div>
      </DialogContent>
    </Dialog>
  );
}
