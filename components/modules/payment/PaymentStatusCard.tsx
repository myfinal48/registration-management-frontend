
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Clock, AlertCircle, CreditCard, RefreshCw } from "lucide-react";
import { usePayment } from "@/hooks/usePayment";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentDTO } from "@/types";

interface PaymentStatusCardProps {
  payment?: PaymentDTO | null;
  isLoading?: boolean;
  onRefresh?: () => void;
}

const STATUS_CONFIG = {
  COMPLETED: {
    icon: CheckCircle,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    badgeClass: "bg-green-100 text-green-800",
    title: "Paiement effectué",
    description: "Votre paiement a été traité avec succès"
  },
  PENDING: {
    icon: Clock,
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    badgeClass: "bg-yellow-100 text-yellow-800",
    title: "Paiement en attente",
    description: "Votre paiement est en cours de traitement"
  },
  CANCELLED: {
    icon: AlertCircle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    badgeClass: "bg-red-100 text-red-800",
    title: "Paiement annulé",
    description: "Votre paiement a été annulé"
  }
} as const;

export function PaymentStatusCard({ payment, isLoading, onRefresh }: PaymentStatusCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!payment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CreditCard className="h-5 w-5 mr-2 text-gray-500" />
            Statut de paiement
          </CardTitle>
          <CardDescription>
            Aucun paiement trouvé pour votre candidature
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Vous devez effectuer un paiement pour finaliser votre candidature.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const config = STATUS_CONFIG[payment.status as keyof typeof STATUS_CONFIG];
  const Icon = config?.icon || AlertCircle;

  return (
    <Card className={`${config?.borderColor || 'border-gray-200'}`}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Icon className={`h-5 w-5 mr-2 ${config?.color || 'text-gray-500'}`} />
          {config?.title || 'Statut de paiement'}
        </CardTitle>
        <CardDescription>
          {config?.description || 'Informations sur votre paiement'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Statut:</span>
          <Badge className={config?.badgeClass || 'bg-gray-100 text-gray-800'}>
            {config?.title || payment.status}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Montant:</span>
          <span className="font-semibold">
            {formatCurrency(payment.amount, payment.currency)}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Date de création:</span>
          <span className="text-sm">
            {formatDate(payment.createdDate)}
          </span>
        </div>
        
        {payment.paidDate && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Date de paiement:</span>
            <span className="text-sm">
              {formatDate(payment.paidDate)}
            </span>
          </div>
        )}

        {payment.status === 'PENDING' && (
          <Alert className={config.bgColor}>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              Votre paiement est en cours de traitement. Cela peut prendre quelques minutes.
            </AlertDescription>
          </Alert>
        )}

        {payment.status === 'COMPLETED' && (
          <Alert className={config.bgColor}>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Félicitations ! Votre paiement a été effectué avec succès.
            </AlertDescription>
          </Alert>
        )}

        {payment.status === 'CANCELLED' && (
          <Alert className={config.bgColor}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Votre paiement a été annulé. Vous pouvez effectuer un nouveau paiement.
            </AlertDescription>
          </Alert>
        )}

        {onRefresh && (
          <Button 
            onClick={onRefresh} 
            variant="outline" 
            size="sm"
            className="w-full"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser le statut
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
