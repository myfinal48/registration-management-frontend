
import { apiClient } from "@/lib/axios";
import axios, { AxiosProgressEvent } from "axios";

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

const EXPORT_HISTORY_KEY = "export_history";

const exportService = {
  // Exporte les détails des candidatures vers Excel
  exportSessionDetails: async ({ sessionId, onProgress }: ExportOptions): Promise<Blob> => {
    const response = await apiClient.get(`/stats/${sessionId}/export/details`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    // Ajouter à l'historique
    const fileName = getFileNameFromResponse(response) || `session-details-${sessionId}.xlsx`;
    addToExportHistory({
      id: Date.now().toString(),
      fileName,
      type: "details",
      sessionId,
      timestamp: new Date(),
      status: "success",
    });

    return response.data;
  },

  // Exporte un rapport complet de session vers Excel
  exportSessionComplete: async ({ sessionId, onProgress }: ExportOptions): Promise<Blob> => {
    const response = await apiClient.get(`/stats/${sessionId}/export/complete`, {
      responseType: "blob",
      onDownloadProgress: onProgress,
    });

    // Ajouter à l'historique
    const fileName = getFileNameFromResponse(response) || `session-complete-${sessionId}.xlsx`;
    addToExportHistory({
      id: Date.now().toString(),
      fileName,
      type: "complete",
      sessionId,
      timestamp: new Date(),
      status: "success",
    });

    return response.data;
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

  // Récupère l'historique des exportations
  getExportHistory: (): ExportHistoryItem[] => {
    if (typeof window === "undefined") return [];

    const historyJson = localStorage.getItem(EXPORT_HISTORY_KEY);
    if (!historyJson) return [];

    try {
      const history = JSON.parse(historyJson);
      return history.map((item: any) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));
    } catch (error) {
      console.error("Error parsing export history:", error);
      return [];
    }
  },

  // Efface l'historique des exportations
  clearExportHistory: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(EXPORT_HISTORY_KEY);
  },
};

// Fonction utilitaire pour extraire le nom de fichier de l'en-tête de réponse
function getFileNameFromResponse(response: any): string | null {
  const contentDisposition = response.headers["content-disposition"];
  if (!contentDisposition) return null;

  const filenameMatch = contentDisposition.match(/filename="(.+)"/);
  return filenameMatch ? filenameMatch[1] : null;
}

// Fonction utilitaire pour ajouter un élément à l'historique des exportations
function addToExportHistory(item: ExportHistoryItem): void {
  if (typeof window === "undefined") return;

  const history = exportService.getExportHistory();
  const updatedHistory = [item, ...history].slice(0, 10); // Garder seulement les 10 dernières exportations

  localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(updatedHistory));
}

export default exportService;
