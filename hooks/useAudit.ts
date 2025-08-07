import { useQuery } from "@tanstack/react-query"
import { auditService } from "@/services/auditService"
import type { AuditLogFilters } from "@/types/audit"
import { AuditCacheKeys } from "@/lib/const";

export function useAuditLogs(filters: AuditLogFilters = {}, enabled = true) {
  return useQuery({
    queryKey: AuditCacheKeys.Search(filters),
    queryFn: () => auditService.searchAuditLogs(filters),
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes (audit data changes frequently)
  })
}

export function useAuditLog(id: number) {
  return useQuery({
    queryKey: AuditCacheKeys.Detail(id),
    queryFn: () => auditService.getAuditLogById(id),
    enabled: !!id,
  })
}

export function useAllAuditLogs() {
  return useQuery({
    queryKey: AuditCacheKeys.All,
    queryFn: auditService.getAllAuditLogs,
  })
}
