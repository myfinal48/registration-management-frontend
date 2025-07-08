import { useQuery } from "@tanstack/react-query"
import { auditService } from "@/services/auditService"
import type { AuditLogFilters } from "@/types/audit"

const AUDIT_QUERY_KEY = ["audit"]

export function useAuditLogs(filters: AuditLogFilters = {}, enabled = true) {
  return useQuery({
    queryKey: [...AUDIT_QUERY_KEY, "search", filters],
    queryFn: () => auditService.searchAuditLogs(filters),
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes (audit data changes frequently)
  })
}

export function useAuditLog(id: number) {
  return useQuery({
    queryKey: [...AUDIT_QUERY_KEY, "detail", id],
    queryFn: () => auditService.getAuditLogById(id),
    enabled: !!id,
  })
}

export function useAllAuditLogs() {
  return useQuery({
    queryKey: [...AUDIT_QUERY_KEY, "all"],
    queryFn: auditService.getAllAuditLogs,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}
