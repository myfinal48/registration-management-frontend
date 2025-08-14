
import { apiClient } from "@/lib/axios";
import { AxiosProgressEvent } from "axios";

export interface ExportOptions {
  sessionId: string | number;
  onProgress?: (progressEvent: AxiosProgressEvent) => void;
}

export interface ExportHistoryItem {
  id: string;
  fileName: string;
  type: "details" | "complete";
  sessionId: string | number;
  timestamp: Date;
  status: "success" | "failed";
}

const BASE_URL = '/stats';

const exportService = {
  // Exporte les détails des candidatures vers Excel
  exportSessionDetails: async ({ sessionId, onProgress }: ExportOptions): Promise<{ blob: Blob; fileName: string }> => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/details`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    const fileName = getFileNameFromResponse(response) || `session-details-${sessionId}.xlsx`;
    return { blob: response.data, fileName };
  },

  // Exporte un rapport complet de session vers Excel
  exportSessionComplete: async ({ sessionId, onProgress }: ExportOptions): Promise<{ blob: Blob; fileName: string }> => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/complete`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    const fileName = getFileNameFromResponse(response) || `session-complete-${sessionId}.xlsx`;
    return { blob: response.data, fileName };
  },

  // Télécharge le blob en tant que fichier
  downloadBlob: (blob: Blob, fileName: string): void => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

// Fonction utilitaire pour extraire le nom de fichier de l'en-tête de réponse
function getFileNameFromResponse(response: any): string | null {
  const contentDisposition = response.headers["content-disposition"];
  if (!contentDisposition) return null;

  const filenameMatch = contentDisposition.match(/filename="(.+)"/);
  return filenameMatch ? filenameMatch[1] : null;
}

export default exportService;
