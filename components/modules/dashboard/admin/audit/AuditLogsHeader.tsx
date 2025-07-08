"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Shield, Users, CheckCircle, XCircle } from "lucide-react"
import type { AuditLog } from "@/types/audit"

interface AuditLogsHeaderProps {
  auditLogs: AuditLog[]
}

export function AuditLogsHeader({ auditLogs }: AuditLogsHeaderProps) {
  const totalLogs = auditLogs.length
  const successfulActions = auditLogs.filter((log) => log.success).length
  const failedActions = auditLogs.filter((log) => !log.success).length
  const uniqueUsers = new Set(auditLogs.map((log) => log.userId)).size

  const stats = [
    {
      title: "Total des logs",
      value: totalLogs,
      icon: Shield,
      color: "text-blue-600",
    },
    {
      title: "Utilisateurs uniques",
      value: uniqueUsers,
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Actions réussies",
      value: successfulActions,
      icon: CheckCircle,
      color: "text-green-600",
    },
    {
      title: "Actions échouées",
      value: failedActions,
      icon: XCircle,
      color: "text-red-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8" />
          Logs d&apos;audit
        </h1>
        <p className="text-muted-foreground">
          Consultez et analysez les logs d&apos;audit du système ({totalLogs} logs trouvés)
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
