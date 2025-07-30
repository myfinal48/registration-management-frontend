import { apiClient } from "@/lib/axios";
import { isAxiosError } from "axios";
import type { ApplicationSubmissionResponseDTO, CandidateApplication, CreateApplicationRequestDTO } from "@/types";

const BASE_URL = "/applications";

export const applicationService = {
  async getMyApplications(): Promise<CandidateApplication[]> {
    const { data } = await apiClient.get<CandidateApplication[]>(`${BASE_URL}/mine`);
    return data;
  },
  async getMyApplicationById(id: number): Promise<CandidateApplication> {
    const { data } = await apiClient.get<CandidateApplication>(`${BASE_URL}/candidate/${id}`);
    return data;
  },
  async createApplication(payload: CreateApplicationRequestDTO): Promise<CandidateApplication> {
    const { data } = await apiClient.post<CandidateApplication>(BASE_URL, payload);
    return data;
  },
  async getAllApplications(status?: string, search?: string, sort?: string): Promise<CandidateApplication[]> {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    
    const { data } = await apiClient.get<CandidateApplication[]>(BASE_URL, { params });
    return data;
  },
  async getApplicationById(id: number): Promise<CandidateApplication> {
    const { data } = await apiClient.get<CandidateApplication>(`${BASE_URL}/${id}`);
    return data;
  },
  async getApplicationStatuses(): Promise<string[]> {
    const { data } = await apiClient.get<string[]>(`${BASE_URL}/statuses`);
    return data;
  },
  async getAssignedApplications(): Promise<CandidateApplication[]> {
    const { data } = await apiClient.get<CandidateApplication[]>(`${BASE_URL}/assigned`);
    return data;
  },
  async submitApplication(id: number, primaryMajorId: number, secondaryMajorId?: number | null): Promise<ApplicationSubmissionResponseDTO> {
    const params = new URLSearchParams();
    params.append('primaryMajorId', primaryMajorId.toString());
    
    if (secondaryMajorId !== undefined && secondaryMajorId !== null) {
      params.append('secondaryMajorId', secondaryMajorId.toString());
    }

    const url = `/applications/submit/${id}?${params.toString()}`;
    console.log('Submitting with URL:', url);
    const response = await apiClient.post(url);
    return response.data;
  },
  async revertApplication(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/revert/${userId}`);
    return data;
  },
  async resetSteps(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/reset-steps/${userId}`);
    return data;
  },
  async reassignAgent(id: number, newAgentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/reassign-agent`, null, { params: { newAgentId } });
    return data;
  },
  async assignAgent(id: number, agentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/assign-agent`, null, { params: { agentId } });
    return data;
  },
  async getMyApplicationBySession(sessionId: number): Promise<CandidateApplication | null> {
    try {
      const { data } = await apiClient.get<CandidateApplication>(`${BASE_URL}/mine/session/${sessionId}`);
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return null; // Pas de candidature trouvée, ce qui est un cas normal
      }
      throw error; // Renvoyer les autres erreurs
    }
  },
  async deleteApplication(id: number): Promise<unknown> {
    const { data } = await apiClient.delete<unknown>(`${BASE_URL}/${id}`);
    return data;
  },

  async isReadyForSubmission(userId: number): Promise<{ isReady: boolean }> {
    const { data } = await apiClient.get<{ isReady: boolean }>(`${BASE_URL}/is-ready-for-submission/${userId}`);
    return data;
  },

  async markApplicationAsPaid(id: number): Promise<unknown> {
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/mark-as-paid`);
    return data;
  },

  async rejectApplication(id: number, reason: string): Promise<unknown> {
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/reject`, { reason });
    return data;
  },

  async approveApplication(id: number, reason?: string): Promise<unknown> {
    const payload = reason ? { reason } : {};
    const { data } = await apiClient.patch<unknown>(`${BASE_URL}/${id}/approve`, payload);
    return data;
  }
}