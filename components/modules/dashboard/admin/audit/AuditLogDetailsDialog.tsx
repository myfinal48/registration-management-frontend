"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { User, Clock, Target, AlertCircle, CheckCircle, XCircle, FileText } from "lucide-react"
import type { AuditLog } from "@/types/audit"

interface AuditLogDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  auditLog: AuditLog
}

export function AuditLogDetailsDialog({ open, onOpenChange, auditLog }: AuditLogDetailsDialogProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const getActionTypeColor = (actionType: string) => {
    switch (actionType) {
      case "LOGIN":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "PAYMENT":
        return "bg-green-100 text-green-800 border-green-200"
      case "DOCUMENT_VALIDATION":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "STEP_REJECTION":
        return "bg-red-100 text-red-800 border-red-200"
      case "APPEAL":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "EXPORT_DOWNLOAD":
        return "bg-indigo-100 text-indigo-800 border-indigo-200"
      case "SESSION_CREATION":
        return "bg-cyan-100 text-cyan-800 border-cyan-200"
      case "DOCUMENT_SUBMISSION":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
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
    return success ? <CheckCircle className="h-5 w-5 text-green-600" /> : <XCircle className="h-5 w-5 text-red-600" />
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Détails du log d&apos;audit #{auditLog.id}
          </DialogTitle>
          <DialogDescription>Informations complètes de l&apos;action auditée</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Action */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(auditLog.success)}
              <div>
                <p className="font-semibold">{auditLog.success ? "Action réussie" : "Action échouée"}</p>
                <p className="text-sm text-muted-foreground">{formatDate(auditLog.timestamp)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge className={getActionTypeColor(auditLog.actionType)}>
                {auditLog.actionType.replace(/_/g, " ")}
              </Badge>
              <Badge className={getRoleColor(auditLog.userRole)}>{auditLog.userRole}</Badge>
            </div>
          </div>

          <Separator />

          {/* User Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Informations utilisateur</h3>
            </div>
            <div className="ml-7 space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Nom complet</p>
                  <p className="font-semibold">
                    {auditLog.userFirstName} {auditLog.userLastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ID Utilisateur</p>
                  <p className="font-semibold">{auditLog.userId}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Action Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Informations de l&apos;action</h3>
            </div>
            <div className="ml-7 space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Type d&apos;action</p>
                  <p className="font-semibold">{auditLog.actionType.replace(/_/g, " ")}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Statut</p>
                  <p className={`font-semibold ${auditLog.success ? "text-green-600" : "text-red-600"}`}>
                    {auditLog.success ? "Succès" : "Échec"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Horodatage complet</p>
                  <p className="font-semibold">{formatDate(auditLog.timestamp)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Target Information */}
          {auditLog.target && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Cible de l&apos;action</h3>
                </div>
                <div className="ml-7 space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Type de cible</p>
                      <p className="font-semibold">{auditLog.target}</p>
                    </div>
                    {auditLog.targetId && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">ID de la cible</p>
                        <p className="font-semibold">{auditLog.targetId}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Details */}
          {auditLog.details && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Détails de l&apos;action</h3>
                </div>
                <div className="ml-7">
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="whitespace-pre-wrap text-sm">{auditLog.details}</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
