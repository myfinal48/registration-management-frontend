import { apiClient } from "@/lib/axios";
import type { CandidateApplication, CreateApplicationRequestDTO } from "@/types";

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
  async createAndSubmitApplication(payload: CreateApplicationRequestDTO): Promise<CandidateApplication> {
    const { data } = await apiClient.post<CandidateApplication>(BASE_URL, payload);
    return data;
  },
  async getAllApplications(status?: string): Promise<CandidateApplication[]> {
    const { data } = await apiClient.get<CandidateApplication[]>(BASE_URL, { params: status ? { status } : {} });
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
  async createApplication(payload: CreateApplicationRequestDTO): Promise<CandidateApplication> {
    const { data } = await apiClient.post<CandidateApplication>(BASE_URL, payload);
    return data;
  },
  async submitApplication(): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/submit`);
    return data;
  },
  async revertApplication(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/revert/${userId}`);
    return data;
  },
  async resetSteps(userId: number): Promise<unknown> {
    const { data } = await apiClient.post<unknown>(`${BASE_URL}/reset-steps/${userId}`);
    return data;
  },
  async createApplicationEmpty(): Promise<CandidateApplication> {
    const { data } = await apiClient.post<CandidateApplication>(`${BASE_URL}/create`);
    return data;
  },
  async reassignAgent(id: number, newAgentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/reassign-agent`, null, { params: { newAgentId } });
    return data;
  },
  async assignAgent(id: number, agentId: number): Promise<string> {
    const { data } = await apiClient.patch<string>(`${BASE_URL}/${id}/assign-agent`, null, { params: { agentId } });
    return data;
  } 
}