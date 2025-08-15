import { apiClient } from "@/lib/axios";
import { StatisticsDetail, RefreshStatistics, ApplicationDetail } from "@/types";

const BASE_URL = '/stats';

export const statisticServices = {
  getStatisticsDetail: async (sessionId: number) => {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/detail`);
    return response.data;
  },

  refreshStatistics: async (sessionId: number) => {
    const response = await apiClient.get<RefreshStatistics>(`${BASE_URL}/${sessionId}/refresh`);
    return response.data;
  },

  exportComplete: async (sessionId: number) => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/complete`, {
      responseType: 'blob'
    });
    return response.data;
  },

  exportDetails: async (sessionId: number) => {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/details`, {
      responseType: 'blob'
    });
    return response.data;
  },

  getApplicationsByStatus: async (status: string) => {
    const response = await apiClient.get<ApplicationDetail[]>(`/applications?status=${status}`);
    return response.data;
  },

  previewExportComplete: async (sessionId: number) => {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/export/complete/preview`);
    return response.data;
  },

  previewExportDetails: async (sessionId: number) => {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/export/details/preview`);
    return response.data;
  }
}
