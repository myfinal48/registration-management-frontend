import { apiClient } from "@/lib/axios";
import type { AppealResponseDTO, SubmitAppealRequestDTO, RespondToAppealRequestDTO } from "@/types/appeal";

export const appealService = {
  async submitAppeal(data: SubmitAppealRequestDTO): Promise<AppealResponseDTO> {
    const response = await apiClient.post("/appeals/submit", data);
    return response.data.data;
  },

  async respondToAppeal(applicationId: number, data: RespondToAppealRequestDTO): Promise<AppealResponseDTO> {
    const response = await apiClient.post(`/appeals/${applicationId}/respond`, data);
    return response.data.data;
  },
}; 