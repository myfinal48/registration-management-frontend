import { apiClient } from "@/lib/axios"
import { User } from "@/types"
import { CreateCandidateRequestData } from "@/types/staff"

const BASE_URL = '/staff'

export const staffServices = {
  createCandidate: async (data: CreateCandidateRequestData) => {
    const response = await apiClient.post<User>(`${BASE_URL}/candidate`, data)
    return response.data
  },
  
  getAllStaff: async (): Promise<User[]> => {
    const response = await apiClient.get<User[]>(BASE_URL)
    return response.data
  },
  
  getStaffByRole: async (role: string): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`${BASE_URL}/${role}`)
    return response.data
  }
}