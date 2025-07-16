import { apiClient } from "@/lib/axios";
import type { AppealResponse, SubmitAppealRequest } from "@/types/appeal";

export const appealService = {
  async getMyAppeals(): Promise<AppealResponse[]> {
    const { data } = await apiClient.get<AppealResponse[]>("/appeals/mine");
    return data;
  },
  async submitAppeal(payload: SubmitAppealRequest): Promise<AppealResponse> {
    const { data } = await apiClient.post<{ data: AppealResponse }>("/appeals/submit", payload);
    // Certains backends renvoient { data: ... }, d'autres directement l'objet
    return data.data ?? data;
  },
}; 