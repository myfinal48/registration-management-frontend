
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatisticsCacheKeys } from '@/lib/const';
import statisticsService from '@/services/statisticsService';
import { StatisticsDetail, RefreshStatistics } from '@/types/statistics';
import { toast } from 'sonner';

export const useStatisticsDetail = (sessionId: number) => {
  const { data: statistics, isLoading, error, refetch } = useQuery({
    queryKey: StatisticsCacheKeys.Session(sessionId),
    queryFn: () => statisticsService.getStatisticsDetail(sessionId),
    staleTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });

  return {
    statistics: statistics as StatisticsDetail,
    isLoading,
    error,
    refetch,
  };
};

export const useRefreshStatistics = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: number) => statisticsService.refreshStatistics(sessionId),
    onSuccess: (data, sessionId) => {
      queryClient.invalidateQueries({ queryKey: StatisticsCacheKeys.Session(sessionId) });
      toast.success('Statistiques mises à jour');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });
};

export const useExportStatistics = () => {
  return useMutation({
    mutationFn: ({ sessionId, type }: { sessionId: number; type: 'complete' | 'details' }) => {
      return type === 'complete'
        ? statisticsService.exportComplete(sessionId)
        : statisticsService.exportDetails(sessionId);
    },
    onSuccess: (blob, { type }) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-${type}-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export téléchargé');
    },
    onError: () => {
      toast.error('Erreur lors de l\'export');
    },
  });
};

export const useApplicationsByStatus = (status: string) => {
  const { data: applications, isLoading, error } = useQuery({
    queryKey: ['applications', 'status', status],
    queryFn: () => statisticsService.getApplicationsByStatus(status),
    staleTime: 5 * 60 * 1000,
    enabled: !!status,
  });

  return {
    applications,
    isLoading,
    error,
  };
};
