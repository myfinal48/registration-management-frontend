
"use client";

import { useQuery, useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import paymentService from '@/services/paymentService';
import { PaymentDTO, PaymentDetailDTO, RegistrationFee } from '@/types';
import { PaymentCacheKeys } from '@/lib/const';
import { queryClient } from '@/providers/query.provider';
import { toast } from 'sonner';

export const usePayment = () => {
  const { status } = useSession();
  const isAuthenticated = status === 'authenticated';

  // Récupérer le montant des frais d'inscription
  const { data: registrationFee, isLoading: isLoadingFee } = useQuery({
    queryKey: PaymentCacheKeys.RegistrationFee,
    queryFn: paymentService.getRegistrationFee,
  });

  // Récupérer l'historique des paiements
  const { data: paymentHistory, isLoading: isLoadingHistory } = useQuery({
    queryKey: PaymentCacheKeys.History,
    queryFn: paymentService.getPaymentHistory,
    enabled: isAuthenticated,
  });

  // Récupérer le paiement actuel
  const { data: currentPayment, isLoading: isLoadingCurrentPayment } = useQuery({
    queryKey: PaymentCacheKeys.Current,
    queryFn: paymentService.getCurrentPayment,
    enabled: isAuthenticated,
    retry: false,
  });

  // Vérifier le statut du paiement
  const checkPaymentStatus = useMutation({
    mutationFn: paymentService.checkPaymentStatus,
    onSuccess: () => {
      // Invalider toutes les queries liées au paiement
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Base });
      queryClient.refetchQueries({ queryKey: PaymentCacheKeys.Current });
    },
  });

  // Déclencher le webhook Stripe
  const triggerStripeWebhook = useMutation({
    mutationFn: (sessionId: string) => paymentService.triggerStripeWebhook(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.Current });
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.History });
    },
  });

  // Créer une session de paiement
  const createPaymentSession = useMutation({
    mutationFn: (amount?: number) => {
      return amount 
        ? paymentService.createPaymentSessionWithAmount(amount)
        : paymentService.createPaymentSession();
    },
    onSuccess: (data) => {
      console.log('Payment session created:', data);
      if (data?.url) {
        console.log('Redirecting to:', data.url);
        window.location.href = data.url;
      } else if (typeof data === 'string') {
        console.log('Redirecting to string:', data);
        window.location.href = data;
      } else {
        console.error('No valid URL found:', data);
      }
    },
    onError: (error) => {
      console.error('Payment session error:', error);
      const errorMessage = error?.message || '';
      if (errorMessage.includes('Query did not return a unique result')) {
        toast.error("Plusieurs paiements détectés. Veuillez contacter l'administration pour résoudre ce problème.");
      } else {
        toast.error("Impossible de créer la session de paiement. Veuillez réessayer ou contacter l'administration.");
      }
    },
  });

  // Récupérer les détails d'un paiement
  const getPaymentDetails = useMutation({
    mutationFn: (paymentId: number) => paymentService.getPaymentDetails(paymentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PaymentCacheKeys.History });
    },
  });

  return {
    registrationFee,
    paymentHistory,
    currentPayment,
    isLoadingFee,
    isLoadingHistory,
    isLoadingCurrentPayment,
    isRedirecting: createPaymentSession.isPending,
    checkPaymentStatus,
    triggerStripeWebhook,
    createPaymentSession,
    createPaymentSessionWithAmount: createPaymentSession,
    getPaymentDetails,
  };
};
