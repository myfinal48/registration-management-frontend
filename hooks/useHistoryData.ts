
"use client";

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import paymentService from '@/services/paymentService';
import { PaymentCacheKeys } from '@/lib/const';

export const useHistoryData = () => {
  const { data: paymentHistory, isLoading: isLoadingHistory } = useQuery({
    queryKey: PaymentCacheKeys.History,
    queryFn: paymentService.getPaymentHistory,
  });

  const { data: sessions, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => apiClient.get('/sessions').then(res => res.data),
    staleTime: 10 * 60 * 1000,
  });

  const { data: majors, isLoading: isLoadingMajors } = useQuery({
    queryKey: ['majors'],
    queryFn: () => apiClient.get('/majors').then(res => res.data),
    staleTime: 10 * 60 * 1000,
  });

  const { data: applications, isLoading: isLoadingApplications } = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => apiClient.get('/applications/mine').then(res => res.data),
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = isLoadingHistory || isLoadingSessions || isLoadingMajors || isLoadingApplications;

  return {
    paymentHistory,
    sessions,
    majors,
    applications,
    isLoading,
  };
};
