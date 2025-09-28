import { apiClient } from "@/lib/axios"
import type { AuditLog, AuditLogFilters } from "@/types/audit"

export const auditService = {
  searchAuditLogs: async (filters: AuditLogFilters): Promise<AuditLog[]> => {
    const params = new URLSearchParams()

    if (filters.userId) params.append("userId", filters.userId.toString())
    if (filters.userRole) params.append("userRole", filters.userRole)
    if (filters.actionType) params.append("actionType", filters.actionType)
    if (filters.success !== undefined) params.append("success", filters.success.toString())
    if (filters.from) params.append("from", filters.from)
    if (filters.to) params.append("to", filters.to)

    const response = await apiClient.get<AuditLog[]>(`/auditlogs-search?${params.toString()}`)
    return response.data
  },

  getAuditLogById: async (id: number): Promise<AuditLog> => {
    const response = await apiClient.get<AuditLog>(`/auditlogs-search/${id}`)
    return response.data
  },

  getAllAuditLogs: async (): Promise<AuditLog[]> => {
    const response = await apiClient.get<AuditLog[]>("/auditlogs-search")
    return response.data
  },
}
