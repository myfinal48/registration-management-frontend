import { apiClient } from "@/lib/axios";
import { StatisticsDetail, RefreshStatistics, ApplicationDetail } from "@/types";

const BASE_URL = '/stats';

class StatisticsService {
  async getStatisticsDetail(sessionId: number) {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/detail`);
    return response.data;
  }

  async refreshStatistics(sessionId: number) {
    const response = await apiClient.get<RefreshStatistics>(`${BASE_URL}/${sessionId}/refresh`);
    return response.data;
  }

  async exportComplete(sessionId: number) {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/complete`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async exportDetails(sessionId: number) {
    const response = await apiClient.get<Blob>(`${BASE_URL}/${sessionId}/export/details`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async getApplicationsByStatus(status: string) {
    const response = await apiClient.get<ApplicationDetail[]>(`/applications?status=${status}`);
    return response.data;
  }

  async previewExportComplete(sessionId: number) {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/export/complete/preview`);
    return response.data;
  }

  async previewExportDetails(sessionId: number) {
    const response = await apiClient.get<StatisticsDetail>(`${BASE_URL}/${sessionId}/export/details/preview`);
    return response.data;
  }
}

const statisticsService = new StatisticsService();
export default statisticsService;