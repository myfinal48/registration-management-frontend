import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from "sonner";
import exportService from "@/services/exportService";
import { ExportOptions, ExportHistoryItem, ApiError } from "@/types";
import { downloadBlob } from "@/lib/export-utils";

const EXPORT_HISTORY_KEY = ['export', 'history'];

export const useExport = ({ sessionId }: { sessionId?: number } = {}) => {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const handleProgress = (progressEvent: any) => {
    if (progressEvent.total) {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      setProgress(percentCompleted);
    }
  };

  const getExportHistory = useQuery({
    queryKey: EXPORT_HISTORY_KEY,
    queryFn: () => [] as ExportHistoryItem[],
    staleTime: Infinity,
  });

  const exportSessionDetails = useMutation({
    mutationFn: async (id: number) => {
      setProgress(0);
      const { blob, fileName } = await exportService.exportSessionDetails({
        sessionId: id,
        onProgress: handleProgress,
      });
      downloadBlob(blob, fileName);
      return { blob, fileName };
    },
    onSuccess: () => {
      toast.success("Export détaillé téléchargé");
      setProgress(0);
    },
    onError: (error: ApiError) => {
      toast.error("Erreur lors de l'export détaillé", {
        description: error.response?.data?.message ?? "Impossible d'exporter les données"
      });
      setProgress(0);
    },
  });

  const exportSessionComplete = useMutation({
    mutationFn: async (id: number) => {
      setProgress(0);
      const { blob, fileName } = await exportService.exportSessionComplete({
        sessionId: id,
        onProgress: handleProgress,
      });
      downloadBlob(blob, fileName);
      return { blob, fileName };
    },
    onSuccess: () => {
      toast.success("Export complet téléchargé");
      setProgress(0);
    },
    onError: (error: ApiError) => {
      toast.error("Erreur lors de l'export complet", {
        description: error.response?.data?.message ?? "Impossible d'exporter les données"
      });
      setProgress(0);
    },
  });

  const clearHistory = useMutation({
    mutationFn: () => Promise.resolve(),
    onSuccess: () => {
      queryClient.setQueryData(EXPORT_HISTORY_KEY, []);
      toast.success("Historique effacé");
    },
  });

  return {
    getExportHistory,
    exportSessionDetails,
    exportSessionComplete,
    clearHistory,
    progress,
    isExporting: exportSessionDetails.isPending || exportSessionComplete.isPending,
  };
};
