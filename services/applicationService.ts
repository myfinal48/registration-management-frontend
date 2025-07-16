import { apiClient } from "@/lib/axios";
import type { CandidateApplication, CreateApplicationRequest } from "@/types/application";

export const applicationService = {
  async getMyApplications(): Promise<CandidateApplication[]> {
    const { data } = await apiClient.get<CandidateApplication[]>("/applications/mine");
    return data;
  },
  async getMyApplicationById(id: number): Promise<CandidateApplication> {
    const { data } = await apiClient.get<CandidateApplication>(`/applications/candidate/${id}`);
    return data;
  },
  async createAndSubmitApplication(payload: CreateApplicationRequest): Promise<CandidateApplication> {
    const { data } = await apiClient.post<CandidateApplication>("/applications", payload);
    return data;
  },
  async getActiveSession(): Promise<import("@/types").Session> {
    const { data } = await apiClient.get<import("@/types").Session[]>("/sessions/active");
    // On suppose qu'il n'y a qu'une seule session active à la fois
    return Array.isArray(data) ? data[0] : data;
  },
}; 