"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  CheckCircle,
  XCircle,
  DollarSign,
  RotateCcw,
  RefreshCw,
  Trash2,
} from "lucide-react"
import type { Application } from "@/types/application"
import { formatDate, getStatusColor, getStepStatusColor } from "@/lib/utils"
import { useUserStepsProgress } from "@/hooks/useApplication"
import type { User } from "@/types/user"
import type { Major } from "@/types/major"
import type { Session } from "@/types/session"



interface ApplicationDetailModalProps {
  application: Application
  users: User[]
  majors: Major[]
  sessions: Session[]
  agents: User[]
  onClose: () => void
  onOpenReassignmentModal: (application: Application) => void
  onStatusChange: (applicationId: number, newStatus: string) => void
  onRevertApplication: (userId: number) => void
  onResetSteps: (userId: number) => void
  onDeleteApplication: (applicationId: number) => void
}

export function ApplicationDetailModal({
  application,
  users,
  majors,
  sessions,
  agents,
  onClose,
  onOpenReassignmentModal,
  onStatusChange,
  onRevertApplication,
  onResetSteps,
  onDeleteApplication,
}: Readonly<ApplicationDetailModalProps>) {
  const { data: userStepsProgress, isLoading: stepsLoading, error: stepsError } = useUserStepsProgress(application.userId)
  
  console.log('User steps progress:', userStepsProgress)
  console.log('Steps loading:', stepsLoading)
  console.log('Steps error:', stepsError)

  const getStepStatusIcon = (status: string) => {
    switch (status) {
      case "VALIDATED":
        return "✅"
      case "IN_PROGRESS":
        return "🔄"
      default:
        return "⏸️"
    }
  }

  const getStepStatus = (stepNumber: number) => {
    // Utiliser les données de l'application
    if (application.steps) {
      const step = application.steps.find(s => s.stepNumber === stepNumber)
      if (step) return step.status
    }
    
    return "NOT_STARTED"
  }

  const calculateProgress = () => {
    // Utiliser les données de l'application
    if (application.steps) {
      const validatedSteps = application.steps.filter(s => s.status === "VALIDATED").length
      return Math.round((validatedSteps / 4) * 100)
    }
    
    return 0
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return "En cours";
      case "SUBMITTED":
        return "Soumise";
      case "APPROVED":
        return "Approuvée";
      case "REJECTED":
        return "Rejetée";
      case "PAID":
        return "Payée";
      default:
        return status;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            👤 Candidature #{application.id} - {application.user?.firstName || users.find(u => u.id === application.userId)?.firstName}{" "}
            {application.user?.lastName || users.find(u => u.id === application.userId)?.lastName}
          </DialogTitle>
          <DialogDescription>Détails complets de la candidature</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Application Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium">Statut de candidature</p>
              <div className="mt-1">
                <Badge className={getStatusColor(application.applicationStatus)}>
                  {getStatusLabel(application.applicationStatus)}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Date de soumission</p>
              <div className="mt-1">📅 {application.submissionDate ? formatDate(application.submissionDate) : "Non soumise"}</div>
            </div>
            <div>
              <p className="text-sm font-medium">Agent assigné</p>
              <div className="mt-1 flex items-center gap-2">
                <div className="flex-1">
                  {application.assignedAgent || (application.assignedAgentId && agents.find(a => a.id === application.assignedAgentId)) ? (
                    <div>
                      <div className="font-medium">
                        {application.assignedAgent?.firstName || agents.find(a => a.id === application.assignedAgentId)?.firstName} {application.assignedAgent?.lastName || agents.find(a => a.id === application.assignedAgentId)?.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{application.assignedAgent?.email || agents.find(a => a.id === application.assignedAgentId)?.email}</div>
                    </div>
                  ) : (
                    <div className="text-gray-500">Non assigné</div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenReassignmentModal(application)}
                >
                  {application.assignedAgent || application.assignedAgentId ? "Réassigner" : "Assigner"}
                </Button>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Session</p>
              <div className="mt-1">{application.session?.name || sessions.find(s => s.id === application.sessionId)?.name || "Non spécifiée"}</div>
            </div>
            <div>
              <p className="text-sm font-medium">Candidat</p>
              <div className="mt-1">
                {application.user || users.find(u => u.id === application.userId) ? (
                  <div>
                    <div className="font-medium">
                      {application.user?.firstName || users.find(u => u.id === application.userId)?.firstName} {application.user?.lastName || users.find(u => u.id === application.userId)?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{application.user?.email || users.find(u => u.id === application.userId)?.email}</div>
                  </div>
                ) : (
                  <div className="text-gray-500">User ID: {application.userId}</div>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">ID Candidature</p>
              <div className="mt-1 font-mono">#{application.id}</div>
            </div>
          </div>

          <Separator />

          {/* Fields */}
          <div>
            <p className="text-sm font-medium">Filières</p>
            <div className="mt-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Filière principale</div>
                <div className="font-medium">
                  {application.primaryMajor?.name || majors.find(m => m.id === application.primaryMajorId)?.name || "Non sélectionnée"}
                </div>
                {(application.primaryMajor?.code || majors.find(m => m.id === application.primaryMajorId)?.code) && (
                  <div className="text-sm text-gray-500">Code: {application.primaryMajor?.code || majors.find(m => m.id === application.primaryMajorId)?.code}</div>
                )}
              </div>
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Filière secondaire</div>
                <div className="font-medium">
                  {application.secondaryMajor?.name || majors.find(m => m.id === application.secondaryMajorId)?.name || "Non sélectionnée"}
                </div>
                {(application.secondaryMajor?.code || majors.find(m => m.id === application.secondaryMajorId)?.code) && (
                  <div className="text-sm text-gray-500">Code: {application.secondaryMajor?.code || majors.find(m => m.id === application.secondaryMajorId)?.code}</div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-medium mb-4">📄 Informations détaillées</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Statut de candidature</div>
                <div className="mt-1">
                  <Badge className={getStatusColor(application.applicationStatus)}>
                    {getStatusLabel(application.applicationStatus)}
                  </Badge>
                </div>
              </div>
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Progression globale</div>
                <div className="mt-1 flex items-center gap-2">
                  <Progress value={calculateProgress()} className="flex-1" />
                  <span className="text-sm font-medium">
                    {calculateProgress()}%
                  </span>
                </div>
              </div>
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Nombre d&apos;étapes</div>
                <div className="font-medium">{application.steps?.length || 4} étapes</div>
              </div>
              <div className="p-3 border rounded-lg">
                <div className="text-sm text-gray-600">Appels</div>
                <div className="font-medium">{application.appealIds?.length || 0} appels</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Steps Progress */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-medium">📋 Progression des étapes</h3>
              <Progress value={calculateProgress()} className="flex-1" />
              <span className="text-sm font-medium">
                {calculateProgress()}%
              </span>
            </div>

            <div className="space-y-3">
              {[1, 2, 3, 4].map((stepNumber) => {
                const stepStatus = getStepStatus(stepNumber)
                const stepNames = [
                  "Informations personnelles",
                  "Informations de contact",
                  "Informations académiques",
                  "Documents",
                ]

                let statusText
                if (stepStatus === "VALIDATED") {
                  statusText = "Validé"
                } else if (stepStatus === "IN_PROGRESS") {
                  statusText = "En cours"
                } else {
                  statusText = "Non commencé"
                }

                return (
                  <div key={stepNumber} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="text-lg">
                        {getStepStatusIcon(stepStatus)}
                      </div>
                      <div>
                        <div className="font-medium">
                          Étape {stepNumber}: {stepNames[stepNumber - 1]}
                        </div>
                      </div>
                    </div>
                    <Badge className={getStepStatusColor(stepStatus)}>{statusText}</Badge>
                  </div>
                )
              })}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div>
            <h3 className="text-lg font-medium mb-4">🎬 Actions</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => onStatusChange(application.id, "APPROVED")}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approuver
              </Button>
              <Button
                onClick={() => onStatusChange(application.id, "REJECTED")}
                variant="destructive"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Rejeter
              </Button>
              <Button
                onClick={() => onStatusChange(application.id, "PAID")}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Marquer payée
              </Button>
              <Button onClick={() => onRevertApplication(application.userId)} variant="outline">
                <RotateCcw className="h-4 w-4 mr-2" />
                Remettre en cours
              </Button>
              <Button onClick={() => onResetSteps(application.userId)} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Réinitialiser étapes
              </Button>
              <Button
                onClick={() => onDeleteApplication(application.id)}
                variant="outline"
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}