import { apiClient } from "@/lib/axios";
import { ExportOptions, ExportResult } from "@/types/export";
import { getFileNameFromResponse } from "@/lib/export-utils";

const BASE_URL = '/stats';

const exportService = {
  exportSessionDetails: async ({ sessionId, onProgress }: ExportOptions): Promise<ExportResult> => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/details`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    const fileName = getFileNameFromResponse(response) || `session-details-${sessionId}.xlsx`;
    return { blob: response.data, fileName };
  },

  exportSessionComplete: async ({ sessionId, onProgress }: ExportOptions): Promise<ExportResult> => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/complete`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    const fileName = getFileNameFromResponse(response) || `session-complete-${sessionId}.xlsx`;
    return { blob: response.data, fileName };
  },
};

export default exportService;
