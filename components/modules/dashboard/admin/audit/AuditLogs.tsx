"use client"

import { useState } from "react"
import { useAuditLogs } from "@/hooks/useAudit"
import { AuditLogsHeader } from "./AuditLogsHeader"
import { AuditFilters } from "./AuditFilters"
import { AuditLogsGrid } from "./AuditLogsGrid"
import { AuditLogsLoading } from "./AuditLogsLoading"
import { AuditLogsError } from "./AuditLogsError"
import type { AuditLogFilters } from "@/types/audit"

export function AuditLogs() {
  const [filters, setFilters] = useState<AuditLogFilters>({})
  const [hasSearched, setHasSearched] = useState(true)

  const { data: auditLogs, isLoading, error, refetch } = useAuditLogs(filters, hasSearched)

  const handleSearch = () => {
    setHasSearched(true)
  }

  const handleFiltersChange = (newFilters: AuditLogFilters) => {
    setFilters(newFilters)
    // Reset search state when filters change significantly
    if (hasSearched) {
      setHasSearched(false)
    }
  }

  if (!hasSearched) {
    return (
      <div className="space-y-6">
        <AuditLogsHeader auditLogs={[]} />
        <AuditFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          isLoading={isLoading}
        />
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mx-auto max-w-md">
            <h3 className="text-lg font-semibold">Prêt à rechercher</h3>
            <p className="text-muted-foreground">
              Configurez vos filtres ci-dessus et cliquez sur &apos;Rechercher&apos; pour consulter les logs d&apos;audit.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <AuditLogsLoading />
  }

  if (error) {
    return (
      <div className="space-y-6">
        <AuditLogsHeader auditLogs={[]} />
        <AuditFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          isLoading={isLoading}
        />
        <AuditLogsError error={error} onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AuditLogsHeader auditLogs={auditLogs || []} />
      <AuditFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onSearch={handleSearch}
        isLoading={isLoading}
      />
      <AuditLogsGrid auditLogs={auditLogs || []} />
    </div>
  )
}
