import { apiClient } from "@/lib/axios";

export const applicationService = {
  async submitApplication(): Promise<string> {
    const response = await apiClient.post("/application/submit");
    return response.data;
  },

  async revertToInProgress(userId: number): Promise<string> {
    const response = await apiClient.post(`/application/revert/${userId}`);
    return response.data;
  },

  async resetAllStepsToInProgress(userId: number): Promise<string> {
    const response = await apiClient.post(`/application/reset-steps/${userId}`);
    return response.data;
  },
}; 