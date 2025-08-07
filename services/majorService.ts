import { apiClient } from "@/lib/axios";
import { Major, MajorDTO, MajorStatusUpdateDTO } from "@/types";

const BASE_URL = "/majors";

export const majorService = {
  // GET /api/v1/majors
  getAll: async (): Promise<Major[]> => {
    const response = await apiClient.get<Major[]>(`${BASE_URL}`);
    return response.data;
  },

  // GET /api/v1/majors/active
  getActive: async (): Promise<Major[]> => {
    const response = await apiClient.get<Major[]>(`${BASE_URL}/active`);
    return response.data;
  },

  // GET /api/v1/majors/{id}
  getById: async (id: number): Promise<Major> => {
    const response = await apiClient.get<Major>(`${BASE_URL}/${id}`);
    return response.data;
  },

  // POST /api/v1/majors
  create: async (data: MajorDTO): Promise<Major> => {
    const response = await apiClient.post<Major>(`${BASE_URL}`, data);
    return response.data;
  },

  // PUT /api/v1/majors/{id}
  update: async (id: number, data: MajorDTO): Promise<Major> => {
    const response = await apiClient.put<Major>(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  // PATCH /api/v1/majors/{id}/status
  updateStatus: async (id: number, data: MajorStatusUpdateDTO): Promise<{ message: string; data: object }> => {
    const response = await apiClient.patch<{ message: string; data: object }>(`${BASE_URL}/${id}/status`, data);
    return response.data;
  },

  // DELETE /api/v1/majors/{id}
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
