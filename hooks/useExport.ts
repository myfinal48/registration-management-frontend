
"use client";

import { useState } from "react";
import { useMutation, useQuery } from '@tanstack/react-query';
import exportService, { ExportHistoryItem } from "@/services/exportService";
import { toast } from "sonner";
import { queryClient } from '@/providers/query.provider';

const EXPORT_HISTORY_KEY = ['export', 'history'];

export function useExport() {
  const [progress, setProgress] = useState(0);

  // Get export history using TanStack Query
  const { data: exportHistory = [] } = useQuery({
    queryKey: EXPORT_HISTORY_KEY,
    queryFn: () => exportService.getExportHistory(),
  });

  // Handle progress
  const handleProgress = (progressEvent: any) => {
    if (progressEvent.total) {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      setProgress(percentCompleted);
    }
  };

  // Export session details mutation
  const exportSessionDetails = useMutation({
    mutationFn: async (sessionId: string | number) => {
      setProgress(0);
      const blob = await exportService.exportSessionDetails({
        sessionId,
        onProgress: handleProgress,
      });
      exportService.downloadBlob(blob, `session-details-${sessionId}.xlsx`);
      return true;
    },
    onSuccess: () => {
      toast.success("Exportation réussie");
      queryClient.invalidateQueries({ queryKey: EXPORT_HISTORY_KEY });
      setProgress(0);
    },
    onError: () => {
      toast.error("Erreur lors de l'exportation des détails de session");
      setProgress(0);
    },
  });

  // Export session complete mutation
  const exportSessionComplete = useMutation({
    mutationFn: async (sessionId: string | number) => {
      setProgress(0);
      const blob = await exportService.exportSessionComplete({
        sessionId,
        onProgress: handleProgress,
      });
      exportService.downloadBlob(blob, `session-complete-${sessionId}.xlsx`);
      return true;
    },
    onSuccess: () => {
      toast.success("Exportation réussie");
      queryClient.invalidateQueries({ queryKey: EXPORT_HISTORY_KEY });
      setProgress(0);
    },
    onError: () => {
      toast.error("Erreur lors de l'exportation du rapport complet");
      setProgress(0);
    },
  });

  // Clear history mutation
  const clearHistory = useMutation({
    mutationFn: () => {
      exportService.clearExportHistory();
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPORT_HISTORY_KEY });
    },
  });

  return {
    isExporting: exportSessionDetails.isPending || exportSessionComplete.isPending,
    progress,
    exportHistory,
    exportSessionDetails: exportSessionDetails.mutate,
    exportSessionComplete: exportSessionComplete.mutate,
    clearHistory: clearHistory.mutate,
  };
}
