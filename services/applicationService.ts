import { apiClient } from "@/lib/axios";
import { ApplicationStatus, Application } from "@/types/registration";
import { User } from "@/types/user";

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

  async getApplications(status?: string): Promise<Application[]> {
    const response = await apiClient.get("/applications", {
      params: status ? { status } : undefined,
    });
    return response.data;
  },

  async getApplicationStatuses(): Promise<string[]> {
    const response = await apiClient.get("/applications/statuses");
    return response.data;
  },
}; 