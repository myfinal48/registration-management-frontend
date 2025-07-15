"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { User, Clock, Target, Eye, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import type { AuditLog } from "@/types/audit"
import { AuditLogDetailsDialog } from "./AuditLogDetailsDialog"

interface AuditLogCardProps {
  auditLog: AuditLog
}

export function AuditLogCard({ auditLog }: AuditLogCardProps) {
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getActionTypeColor = (actionType: string) => {
    switch (actionType) {
      case "LOGIN":
        return "bg-blue-100 text-blue-800 border border-blue-200 px-2 py-1 rounded text-xs font-semibold dark:bg-blue-900 dark:text-blue-200 dark:border-blue-700"
      case "PAYMENT":
        return "bg-green-100 text-green-800 border border-green-200 px-2 py-1 rounded text-xs font-semibold dark:bg-green-900 dark:text-green-200 dark:border-green-700"
      case "DOCUMENT_VALIDATION":
        return "bg-purple-100 text-purple-800 border border-purple-200 px-2 py-1 rounded text-xs font-semibold dark:bg-purple-900 dark:text-purple-200 dark:border-purple-700"
      case "STEP_REJECTION":
        return "bg-red-100 text-red-800 border border-red-200 px-2 py-1 rounded text-xs font-semibold dark:bg-red-900 dark:text-red-200 dark:border-red-700"
      case "APPEAL":
        return "bg-orange-100 text-orange-800 border border-orange-200 px-2 py-1 rounded text-xs font-semibold dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700"
      case "EXPORT_DOWNLOAD":
        return "bg-indigo-100 text-indigo-800 border border-indigo-200 px-2 py-1 rounded text-xs font-semibold dark:bg-indigo-900 dark:text-indigo-200 dark:border-indigo-700"
      case "SESSION_CREATION":
        return "bg-cyan-100 text-cyan-800 border border-cyan-200 px-2 py-1 rounded text-xs font-semibold dark:bg-cyan-900 dark:text-cyan-200 dark:border-cyan-700"
      case "DOCUMENT_SUBMISSION":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200 px-2 py-1 rounded text-xs font-semibold dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-700"
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200 px-2 py-1 rounded text-xs font-semibold dark:bg-gray-900 dark:text-gray-200 dark:border-gray-700"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800"
      case "DOCTOR":
        return "bg-blue-100 text-blue-800"
      case "USER":
        return "bg-green-100 text-green-800"
      case "STUDENT":
        return "bg-purple-100 text-purple-800"
      case "TEACHER":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (success: boolean) => {
    return success ? <CheckCircle className="h-4 w-4 text-green-600" /> : <XCircle className="h-4 w-4 text-red-600" />
  }

  return (
    <>
      <Card className="h-full hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Log #{auditLog.id}
              </CardTitle>
              <div className="flex gap-2">
                <Badge className={getActionTypeColor(auditLog.actionType)}>
                  {auditLog.actionType.replace(/_/g, " ")}
                </Badge>
                <Badge className={getRoleColor(auditLog.userRole)}>{auditLog.userRole}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(auditLog.success)}
              <Badge variant={auditLog.success ? "default" : "destructive"}>
                {auditLog.success ? "Succès" : "Échec"}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* User Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <User className="h-4 w-4 text-muted-foreground" />
              Utilisateur
            </div>
            <div className="ml-6 space-y-1">
              <p className="font-semibold">
                {auditLog.userFirstName} {auditLog.userLastName}
              </p>
              <p className="text-sm text-muted-foreground">ID: {auditLog.userId}</p>
            </div>
          </div>

          <Separator />

          {/* Timestamp */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Horodatage
            </div>
            <div className="ml-6">
              <p className="text-sm">{formatDate(auditLog.timestamp)}</p>
            </div>
          </div>

          <Separator />

          {/* Target Info */}
          {auditLog.target && (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  Cible
                </div>
                <div className="ml-6 space-y-1">
                  <p className="text-sm font-medium">{auditLog.target}</p>
                  {auditLog.targetId && <p className="text-sm text-muted-foreground">ID: {auditLog.targetId}</p>}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Details Preview */}
          {auditLog.details && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Détails</p>
              <p className="text-sm text-muted-foreground line-clamp-2">{auditLog.details}</p>
            </div>
          )}
        </CardContent>

        <div className="p-6 pt-0">
          <Button variant="outline" onClick={() => setShowDetailsDialog(true)} className="w-full">
            <Eye className="mr-2 h-4 w-4" />
            Voir les détails
          </Button>
        </div>
      </Card>

      <AuditLogDetailsDialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog} auditLog={auditLog} />
    </>
  )
}
