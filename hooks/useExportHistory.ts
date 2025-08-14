"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import exportService from '@/services/exportService';
import { ExportHistoryItem, ExportOptions } from '@/types';
import { downloadBlob } from '@/lib/export-utils';

const EXPORT_HISTORY_KEY = ['export-history'];

export const useExportHistory = () => {
  const queryClient = useQueryClient();

  // Récupère l'historique depuis le cache TanStack Query
  const { data: exportHistory = [] } = useQuery({
    queryKey: EXPORT_HISTORY_KEY,
    queryFn: () => [] as ExportHistoryItem[],
    staleTime: Infinity, // Les données ne deviennent jamais obsolètes
  });

  // Ajoute un élément à l'historique
  const addToHistory = (item: ExportHistoryItem) => {
    const currentHistory = queryClient.getQueryData<ExportHistoryItem[]>(EXPORT_HISTORY_KEY) || [];
    const updatedHistory = [item, ...currentHistory].slice(0, 10); // Garder les 10 dernières
    queryClient.setQueryData(EXPORT_HISTORY_KEY, updatedHistory);
  };

  // Efface l'historique
  const clearHistory = () => {
    queryClient.setQueryData(EXPORT_HISTORY_KEY, []);
  };

  return {
    exportHistory,
    addToHistory,
    clearHistory,
  };
};

export const useExportSession = () => {
  const { addToHistory } = useExportHistory();

  const exportDetailsMutation = useMutation({
    mutationFn: (options: ExportOptions) => exportService.exportSessionDetails(options),
    onSuccess: ({ blob, fileName }, { sessionId }) => {
      downloadBlob(blob, fileName);
      addToHistory({
        id: Date.now().toString(),
        fileName,
        type: "details",
        sessionId,
        timestamp: new Date(),
        status: "success",
      });
      toast.success('Export détaillé téléchargé');
    },
    onError: (error, { sessionId }) => {
      addToHistory({
        id: Date.now().toString(),
        fileName: `session-details-${sessionId}.xlsx`,
        type: "details",
        sessionId,
        timestamp: new Date(),
        status: "failed",
      });
      toast.error('Erreur lors de l\'export détaillé');
    },
  });

  const exportCompleteMutation = useMutation({
    mutationFn: (options: ExportOptions) => exportService.exportSessionComplete(options),
    onSuccess: ({ blob, fileName }, { sessionId }) => {
      downloadBlob(blob, fileName);
      addToHistory({
        id: Date.now().toString(),
        fileName,
        type: "complete",
        sessionId,
        timestamp: new Date(),
        status: "success",
      });
      toast.success('Export complet téléchargé');
    },
    onError: (error, { sessionId }) => {
      addToHistory({
        id: Date.now().toString(),
        fileName: `session-complete-${sessionId}.xlsx`,
        type: "complete",
        sessionId,
        timestamp: new Date(),
        status: "failed",
      });
      toast.error('Erreur lors de l\'export complet');
    },
  });

  return {
    exportDetails: exportDetailsMutation.mutate,
    exportComplete: exportCompleteMutation.mutate,
    isExportingDetails: exportDetailsMutation.isPending,
    isExportingComplete: exportCompleteMutation.isPending,
  };
};