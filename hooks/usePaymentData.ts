
"use client";

import { useQuery } from '@tanstack/react-query';
import { useMyApplications } from './useApplication';
import { formatCurrency } from '@/lib/utils';
import { PaymentCacheKeys } from '@/lib/const';
import { paymentService } from '@/services/paymentService';
import { apiClient } from '@/lib/axios';
import { Session, Major, PaymentDTO, PaymentTableData } from '@/types';

export const usePaymentData = () => {
  const { data: currentApplications } = useMyApplications();

  const { data: sessions, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => apiClient.get('/sessions').then(res => res.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: majors, isLoading: isLoadingMajors } = useQuery({
    queryKey: ['majors'],
    queryFn: () => apiClient.get('/majors').then(res => res.data),
    staleTime: 5 * 60 * 1000,
  });

  const { data: paymentHistory, isLoading: isLoadingHistory } = useQuery({
    queryKey: PaymentCacheKeys.History,
    queryFn: paymentService.getHistory,
    retry: false,
  });

  const { data: paymentStatus, isLoading: isLoadingStatus } = useQuery({
    queryKey: PaymentCacheKeys.Status,
    queryFn: paymentService.getStatus,
    retry: false,
  });

  const isLoading = isLoadingSessions || isLoadingMajors || isLoadingHistory || isLoadingStatus;

  const tableData: PaymentTableData[] = sessions?.map((session: Session) => {
    const activeMajor = majors?.find((major: Major) => major.active);
    const hasPayment = Array.isArray(paymentHistory) && paymentHistory.some((payment: PaymentDTO) => {
      const normalizedStatus = payment.status?.toUpperCase();
      return normalizedStatus === "COMPLETED" || normalizedStatus === "PAID";
    });

    return {
      session: session.name,
      year: session.year,
      major: activeMajor?.name || "Non définie",
      amount: formatCurrency(session.registrationFee, "XAF"),
      paymentStatus: hasPayment ? "Payé" : "Non payé",
      status: Array.isArray(currentApplications) && currentApplications[0]?.applicationStatus === "APPROVED" ? "approved" : "pending"
    };
  }) || [];

  const isApproved = Array.isArray(currentApplications) && currentApplications[0]?.applicationStatus === "APPROVED";

  return {
    sessions,
    majors,
    paymentHistory,
    paymentStatus,
    tableData,
    isApproved,
    isLoading,
  };
};
