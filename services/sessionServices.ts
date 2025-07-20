import { apiClient } from "@/lib/axios";
import { Session, CreateSessionRequest, UpdateSessionRequest } from "@/types";

const BASE_URL = "/sessions";

export const sessionServices = {
  getAll: async () => {
    const response = await apiClient.get<Session[]>(`${BASE_URL}`);
    return response.data;
  },
  getById: async (id: number) => {
    const response = await apiClient.get<Session>(`${BASE_URL}/${id}`);
    return response.data;
  },
  create: async (data: CreateSessionRequest) => {
    const response = await apiClient.post<Session>(`${BASE_URL}`, data);
    return response.data;
  },
  update: async (id: number, data: UpdateSessionRequest) => {
    const response = await apiClient.put<Session>(`${BASE_URL}/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await apiClient.delete(`${BASE_URL}/${id}`);
    return response.data;
  },
  getAllActive: async () => {
    const response = await apiClient.get<Session[]>(`${BASE_URL}/active`);
    return response.data;
  },
  getByYear: async (year: string) => {
    const response = await apiClient.get<Session[]>(`${BASE_URL}/year/${year}`);
    return response.data;
  },
}; 