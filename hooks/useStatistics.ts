
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import statisticsService from '@/services/statisticsService';
import { StatisticsCacheKeys } from '@/lib/const';
import { StatisticsDetail, RefreshStatistics, ApplicationDetail, ApiError } from '@/types';
import { downloadBlob } from '@/lib/export-utils';

export const useStatistics = ({ sessionId }: { sessionId?: number }) => {
  const queryClient = useQueryClient();

  const getStatisticsDetail = useQuery({
    queryKey: StatisticsCacheKeys.Session(sessionId!),
    queryFn: () => statisticsService.getStatisticsDetail(sessionId!),
    enabled: !!sessionId,
    staleTime: 5 * 60 * 1000,
  });

  const refreshStatistics = useMutation({
    mutationFn: (id: number) => statisticsService.refreshStatistics(id),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: StatisticsCacheKeys.Session(id) });
      toast.success('Statistiques mises à jour');
    },
    onError: (error: ApiError) => {
      toast.error('Erreur lors de la mise à jour', {
        description: error.response?.data?.message ?? 'Impossible de rafraîchir les statistiques'
      });
    },
  });

  const exportComplete = useMutation({
    mutationFn: (id: number) => statisticsService.exportComplete(id),
    onSuccess: (blob) => {
      downloadBlob(blob, `export-complete-${Date.now()}.xlsx`);
      toast.success('Export complet téléchargé');
    },
    onError: (error: ApiError) => {
      toast.error('Erreur lors de l\'export complet', {
        description: error.response?.data?.message ?? 'Impossible d\'exporter les données'
      });
    },
  });

  const exportDetails = useMutation({
    mutationFn: (id: number) => statisticsService.exportDetails(id),
    onSuccess: (blob) => {
      downloadBlob(blob, `export-details-${Date.now()}.xlsx`);
      toast.success('Export détaillé téléchargé');
    },
    onError: (error: ApiError) => {
      toast.error('Erreur lors de l\'export détaillé', {
        description: error.response?.data?.message ?? 'Impossible d\'exporter les données'
      });
    },
  });

  const previewExportComplete = useQuery({
    queryKey: ['export-preview', 'complete', sessionId],
    queryFn: () => statisticsService.previewExportComplete(sessionId!),
    enabled: false,
  });

  const previewExportDetails = useQuery({
    queryKey: ['export-preview', 'details', sessionId],
    queryFn: () => statisticsService.previewExportDetails(sessionId!),
    enabled: false,
  });

  return {
    getStatisticsDetail,
    refreshStatistics,
    exportComplete,
    exportDetails,
    previewExportComplete,
    previewExportDetails,
  };
};

export const useApplicationsByStatus = (status: string) => {
  return useQuery({
    queryKey: ['applications', 'status', status],
    queryFn: () => statisticsService.getApplicationsByStatus(status),
    enabled: !!status,
    staleTime: 5 * 60 * 1000,
  });
};
