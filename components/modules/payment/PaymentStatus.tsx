
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { paymentService } from "@/services/paymentService";
import { PaymentCacheKeys } from '@/lib/const';
import type { PaymentDTO } from "@/types/payment";

interface PaymentStatusProps {
  sessionId?: string;
  redirectPath?: string;
}

export function PaymentStatus({ sessionId, redirectPath }: Readonly<PaymentStatusProps>) {
  void sessionId;
  void redirectPath;
  const { status } = useSession();
  const isAuthenticated = status === 'authenticated';

  const { data: payment, isLoading: loading, error, refetch } = useQuery<PaymentDTO | null>({
    queryKey: PaymentCacheKeys.Current,
    queryFn: paymentService.getCurrent,
    enabled: isAuthenticated,
    retry: false,
    refetchInterval: 5000,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'PENDING':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'CANCELLED':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Paiement effectué';
      case 'PENDING':
        return 'Paiement en attente';
      case 'CANCELLED':
        return 'Paiement annulé';
      default:
        return 'Statut inconnu';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="ml-2">Chargement du statut de paiement...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center text-red-600">
            <AlertCircle className="h-5 w-5 mr-2" />
            Erreur lors du chargement du statut de paiement
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!payment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2 text-gray-500" />
            Statut de paiement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">Aucun paiement trouvé pour votre candidature.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          {getStatusIcon(payment.status)}
          <span className="ml-2">Statut de paiement</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Statut:</span>
          <Badge className={getStatusColor(payment.status)}>
            {getStatusText(payment.status)}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Montant:</span>
          <span className="text-sm text-gray-900">
            {payment.amount} {payment.currency}
          </span>
        </div>
        
        {payment.createdDate && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Date de création:</span>
            <span className="text-sm text-gray-900">
              {new Date(payment.createdDate).toLocaleDateString('fr-FR')}
            </span>
          </div>
        )}
        
        {payment.paidDate && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Date de paiement:</span>
            <span className="text-sm text-gray-900">
              {new Date(payment.paidDate).toLocaleDateString('fr-FR')}
            </span>
          </div>
        )}
        
        {payment.status === 'PENDING' && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              Votre session de paiement est en attente. Si vous n&apos;avez pas terminé le processus, 
              veuillez contacter l&apos;administration.
            </p>
          </div>
        )}
        
        {payment.status === 'COMPLETED' && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-800">
              Votre paiement a été effectué avec succès. Votre candidature est maintenant complète.
            </p>
          </div>
        )}
        
        {payment.status === 'CANCELLED' && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">
              Votre paiement a été annulé. Veuillez procéder à un nouveau paiement.
            </p>
          </div>
        )}
        
        <div className="mt-4">
          <Button 
            onClick={() => refetch()} 
            variant="outline" 
            size="sm"
            className="w-full"
          >
            Actualiser le statut
          </Button>
        </div>
        
        {payment?.status === 'PENDING' && (
          <div className="mt-2 text-xs text-muted-foreground text-center">
            Mise à jour automatique toutes les 5 secondes
          </div>
        )}
      </CardContent>
    </Card>
  );
}
