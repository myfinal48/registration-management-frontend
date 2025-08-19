
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import paymentService from '@/services/paymentService';
import { PaymentCacheKeys } from '@/lib/const';
import { PaymentDTO, PaymentDetailDTO, CreateSessionResponse } from '@/types';

export const usePaymentManager = () => {
  const { status } = useSession();
  const queryClient = useQueryClient();
  const isAuthenticated = status === 'authenticated';

  // Queries
  const registrationFeeQuery = useQuery({
    queryKey: PaymentCacheKeys.RegistrationFee,
    queryFn: paymentService.getRegistrationFee,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const paymentHistoryQuery = useQuery({
    queryKey: PaymentCacheKeys.History,
    queryFn: paymentService.getPaymentHistory,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const currentPaymentQuery = useQuery({
    queryKey: PaymentCacheKeys.Current,
    queryFn: paymentService.getCurrentPayment,
    enabled: isAuthenticated,
    retry: false,
    refetchInterval: (data) => {
      // Auto-refresh si le paiement est en attente
      return data?.status === 'PENDING' ? 10000 : false; // 10 secondes
    },
  });

  const paymentStatusQuery = useQuery({
    queryKey: PaymentCacheKeys.Status,
    queryFn: paymentService.checkPaymentStatus,
    enabled: isAuthenticated,
    retry: false,
  });

  // Mutations
  const createPaymentSessionMutation = useMutation({
    mutationFn: (amount?: number) => {
      return amount 
        ? paymentService.createPaymentSessionWithAmount(amount)
        : paymentService.createPaymentSession();
    },
    onSuccess: (data: CreateSessionResponse) => {
      console.log('Payment session created:', data);
      if (data?.url) {
        window.location.href = data.url;
      } else if (typeof data === 'string') {
        window.location.href = data;
      } else {
        console.error('No valid URL found:', data);
        toast.error('URL de paiement invalide');
      }
    },
    onError: (error: any) => {
      console.error('Payment session error:', error);
      const errorMessage = error?.message || '';
      
      if (errorMessage.includes('Query did not return a unique result')) {
        toast.error("Plusieurs paiements détectés. Veuillez contacter l'administration.");
      } else if (errorMessage.includes('Network')) {
        toast.error("Erreur de connexion. Vérifiez votre connexion internet.");
      } else {
        toast.error("Impossible de créer la session de paiement. Veuillez réessayer.");
      }
    },
  });

  const checkPaymentStatusMutation = useMutation({
    mutationFn: paymentService.checkPaymentStatus,
    onSuccess: () => {
      // Invalider toutes les queries liées au paiement
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Base });
      queryClient.refetchQueries({ queryKey: PaymentCacheKeys.Current });
      toast.success('Statut de paiement mis à jour');
    },
    onError: () => {
      toast.error('Erreur lors de la vérification du statut');
    },
  });

  const triggerStripeWebhookMutation = useMutation({
    mutationFn: (sessionId: string) => paymentService.triggerStripeWebhook(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Current });
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.History });
      toast.success('Webhook déclenché avec succès');
    },
    onError: () => {
      toast.error('Erreur lors du déclenchement du webhook');
    },
  });

  const getPaymentDetailsMutation = useMutation({
    mutationFn: (paymentId: number) => paymentService.getPaymentDetails(paymentId),
    onError: () => {
      toast.error('Erreur lors de la récupération des détails');
    },
  });

  // Helper functions
  const refreshPaymentData = () => {
    queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Base });
    queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Current });
    queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Status });
    queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.History });
    // Forcer le refetch immédiat
    void currentPaymentQuery.refetch();
    void paymentStatusQuery.refetch();
    void paymentHistoryQuery.refetch();
  };

  // Vérifier le statut depuis plusieurs sources pour plus de fiabilité
  const paymentStatusFromQuery = paymentStatusQuery.data;
  const currentPaymentStatus = currentPaymentQuery.data?.status;
  
  const hasCompletedPayment = 
    currentPaymentStatus === 'COMPLETED' || 
    paymentStatusFromQuery === 'COMPLETED' ||
    (paymentHistoryQuery.data && paymentHistoryQuery.data.length > 0 && 
     paymentHistoryQuery.data.some((payment: PaymentDTO) => payment.status === 'COMPLETED'));
     
  const hasPendingPayment = 
    currentPaymentStatus === 'PENDING' && !hasCompletedPayment;
    
  const hasCancelledPayment = currentPaymentStatus === 'CANCELLED';

  const isLoading = 
    registrationFeeQuery.isLoading || 
    paymentHistoryQuery.isLoading || 
    currentPaymentQuery.isLoading ||
    paymentStatusQuery.isLoading;

  const isCreatingSession = createPaymentSessionMutation.isPending;

  // Rafraîchir les données quand l'utilisateur revient sur la page
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isAuthenticated) {
        refreshPaymentData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isAuthenticated]);

  return {
    // Data
    registrationFee: registrationFeeQuery.data,
    paymentHistory: paymentHistoryQuery.data,
    currentPayment: currentPaymentQuery.data,
    paymentStatus: paymentStatusQuery.data,

    // Loading states
    isLoading,
    isCreatingSession,
    isLoadingFee: registrationFeeQuery.isLoading,
    isLoadingHistory: paymentHistoryQuery.isLoading,
    isLoadingCurrentPayment: currentPaymentQuery.isLoading,
    isLoadingStatus: paymentStatusQuery.isLoading,

    // Payment states
    hasCompletedPayment,
    hasPendingPayment,
    hasCancelledPayment,

    // Mutations
    createPaymentSession: createPaymentSessionMutation.mutate,
    checkPaymentStatus: checkPaymentStatusMutation.mutate,
    triggerStripeWebhook: triggerStripeWebhookMutation.mutate,
    getPaymentDetails: getPaymentDetailsMutation.mutate,

    // Mutation states
    isCheckingStatus: checkPaymentStatusMutation.isPending,
    isTriggeringWebhook: triggerStripeWebhookMutation.isPending,
    isGettingDetails: getPaymentDetailsMutation.isPending,

    // Mutation data
    paymentDetails: getPaymentDetailsMutation.data,

    // Helper functions
    refreshPaymentData,

    // Error states
    registrationFeeError: registrationFeeQuery.error,
    paymentHistoryError: paymentHistoryQuery.error,
    currentPaymentError: currentPaymentQuery.error,
    paymentStatusError: paymentStatusQuery.error,
  };
};
