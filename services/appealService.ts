import { apiClient } from "@/lib/axios";
import type { Appeal, RespondToAppealRequestDTO, SubmitAppealRequestDTO } from "@/types";

const BASE_URL = "/appeals";

export const appealService = {
  async getAllAppeals(): Promise<Appeal[]> {
    const { data } = await apiClient.get<Appeal[]>(BASE_URL);
    return data;
  },
  async getAppealById(id: number): Promise<Appeal> {
    const { data } = await apiClient.get<Appeal>(`${BASE_URL}/${id}`);
    return data;
  },
  async getMyAppeals(): Promise<Appeal[]> {
    const { data } = await apiClient.get<Appeal[]>(`${BASE_URL}/mine`);
    return data;
  },
  async submitAppeal(payload: SubmitAppealRequestDTO): Promise<Appeal> {
    const { data } = await apiClient.post<{ data: Appeal }>(`${BASE_URL}/submit`, payload);
    return data.data ?? data;
  },
  async respondToAppeal(applicationId: number, payload: RespondToAppealRequestDTO): Promise<{ message: string; data: unknown }> {
    const { data } = await apiClient.post<{ message: string; data: unknown }>(`${BASE_URL}/${applicationId}/respond`, payload);
    return data;
  },
}; 