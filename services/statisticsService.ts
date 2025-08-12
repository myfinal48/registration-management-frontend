import { apiClient } from "@/lib/axios";

class StatisticsService {
  async getStatisticsDetail(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/detail`);
      return response.data;
    } catch (error) {
      console.error('Error getting statistics detail:', error);
      throw error;
    }
  }

  async refreshStatistics(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/refresh`);
      return response.data;
    } catch (error) {
      console.error('Error refreshing statistics:', error);
      throw error;
    }
  }

  async exportComplete(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/export/complete`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting complete:', error);
      throw error;
    }
  }

  async exportDetails(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/export/details`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting details:', error);
      throw error;
    }
  }

  async getApplicationsByStatus(status: string) {
    try {
      const response = await apiClient.get(`/applications?status=${status}`);
      return response.data;
    } catch (error) {
      console.error('Error getting applications by status:', error);
      throw error;
    }
  }

  async previewExportComplete(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/export/complete/preview`);
      return response.data;
    } catch (error) {
      console.error('Error previewing complete export:', error);
      throw error;
    }
  }

  async previewExportDetails(sessionId: number) {
    try {
      const response = await apiClient.get(`/stats/${sessionId}/export/details/preview`);
      return response.data;
    } catch (error) {
      console.error('Error previewing details export:', error);
      throw error;
    }
  }
}

const statisticsService = new StatisticsService();
export default statisticsService;