"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  RotateCcw,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { ApplicationsDataTable } from "./Applications-data-table"
import { AgentReassignmentModal } from "./Agent-reassignment-modal"
import type { Application } from "@/types/application"
import {
  useAllApplications,
  useApproveApplication,
  useRejectApplication,
  useMarkApplicationAsPaid,
  useAssignAgent,
  useReassignAgent,
  useRevertApplication,
  useResetSteps,
  useDeleteApplication,
} from "@/hooks/useApplication"
import { useUsers } from "@/hooks/useUsers"
import { calculateProgressPercentage, formatDate, getStatusColor, getStepStatusColor, getStepStatus } from "@/lib/utils"
import { useAgents } from "@/hooks/useStaff"
import { useMajors } from "@/hooks/useMajors"
import { useSessions } from "@/hooks/useSessions"

export function AdminDashboard() {
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [reassignmentApplication, setReassignmentApplication] = useState<Application | null>(null)

  // React Query hooks
  const { data: applications = [], isLoading: applicationsIsLoading, refetch } = useAllApplications("all");
  const { data: agents = [], isLoading: agentsIsLoading } = useAgents();
  const { data: majors = [], isLoading: majorsIsLoading } = useMajors();
  const { getUsers } = useUsers();
  const { data: usersData, isLoading: usersIsLoading } = getUsers;
  const users = usersData ?? [];
  const { getSessions } = useSessions();
  const { data: sessions = [], isLoading: sessionsIsLoading } = getSessions;

  const isLoading = applicationsIsLoading || usersIsLoading || agentsIsLoading || majorsIsLoading || sessionsIsLoading;
  const approveApplicationMutation = useApproveApplication()
  const rejectApplicationMutation = useRejectApplication()
  const markAsPaidMutation = useMarkApplicationAsPaid()
  const assignAgentMutation = useAssignAgent()
  const reassignAgentMutation = useReassignAgent()
  const revertApplicationMutation = useRevertApplication()
  const resetStepsMutation = useResetSteps()
  const deleteApplicationMutation = useDeleteApplication()


  // Calculate statistics
  const stats = {
    inProgress: applications.filter((app) => app.applicationStatus === "IN_PROGRESS").length,
    submitted: applications.filter((app) => app.applicationStatus === "SUBMITTED").length,
    approved: applications.filter((app) => app.applicationStatus === "APPROVED").length,
    rejected: applications.filter((app) => app.applicationStatus === "REJECTED").length,
    paid: applications.filter((app) => app.applicationStatus === "PAID").length,
  }

  // Filter applications
  const filteredApplications = applications.filter(() => {
    return true
  })
  
  console.log('Filtered applications:', filteredApplications)
  console.log('Filtered applications length:', filteredApplications.length)

  const handleApproveApplication = async (applicationId: number) => {
    try {
      await approveApplicationMutation.mutateAsync({ id: applicationId })
    } catch {
    }
  }

  const handleRejectApplication = async (applicationId: number) => {
    const reason = prompt("Raison du rejet (optionnel):")
    if (reason !== null) {
      // User didn't cancel
      try {
        await rejectApplicationMutation.mutateAsync({ id: applicationId, reason: reason || "Aucune raison spécifiée" })
      } catch {
        // Error handling is done in the hook
      }
    }
  }

  const handleMarkAsPaid = async (applicationId: number) => {
    try {
      await markAsPaidMutation.mutateAsync(applicationId)
    } catch {
      // Error handling is done in the hooks
    }
  }

  const handleStatusChange = async (applicationId: number, newStatus: string) => {
    switch (newStatus) {
      case "APPROVED":
        await handleApproveApplication(applicationId)
        break
      case "REJECTED":
        await handleRejectApplication(applicationId)
        break
      case "PAID":
        await handleMarkAsPaid(applicationId)
        break
      default:
        toast.error("Action non supportée")
    }
  }

  const handleAgentAssignment = async (applicationId: number, agentId: number) => {
    try {
      const application = applications.find((app) => app.id === applicationId)
      if (application?.assignedAgentId) {
        await reassignAgentMutation.mutateAsync({ id: applicationId, newAgentId: agentId })
      } else {
        await assignAgentMutation.mutateAsync({ id: applicationId, agentId })
      }
    } catch {
    }
  }

  const handleOpenReassignmentModal = (application: Application) => {
    setReassignmentApplication(application)
  }

  const handleResetSteps = async (userId: number) => {
    try {
      await resetStepsMutation.mutateAsync(userId)
    } catch {
    }
  }

  const handleRevertApplication = async (userId: number) => {
    try {
      await revertApplicationMutation.mutateAsync(userId)
    } catch {
    }
  }

  const handleDeleteApplication = async (applicationId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette candidature ?")) {
      return
    }

    try {
      await deleteApplicationMutation.mutateAsync(applicationId)
    } catch {
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">📊 Gestion des candidatures</h1>
          </div>
          <Button onClick={() => refetch()} disabled={isLoading}>
            {isLoading ? "Chargement..." : "Actualiser"}
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En cours</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Soumises</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.submitted}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approuvées</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejetées</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payées</CardTitle>
              <DollarSign className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.paid}</div>
            </CardContent>
          </Card>
        </div>

        {/* Applications Data Table */}
        <ApplicationsDataTable
          users={users}
          isLoading={isLoading}
          data={filteredApplications}
          agents={agents}
          majors={majors}
          sessions={sessions}
          onViewApplication={setSelectedApplication}
          onStatusChange={handleStatusChange}
          onAgentAssignment={handleAgentAssignment}
          onOpenReassignmentModal={handleOpenReassignmentModal}
          onResetSteps={handleResetSteps}
          onRevertApplication={handleRevertApplication}
          onDeleteApplication={handleDeleteApplication}
        />

        {/* Application Detail Modal */}
        {selectedApplication && (
          <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  👤 Candidature #{selectedApplication.id} - {selectedApplication.user?.firstName || users.find(u => u.id === selectedApplication.userId)?.firstName}{" "}
                  {selectedApplication.user?.lastName || users.find(u => u.id === selectedApplication.userId)?.lastName}
                </DialogTitle>
                <DialogDescription>Détails complets de la candidature</DialogDescription>
              </DialogHeader>
              {/* Debug info - remove in production */}
              {process.env.NODE_ENV === 'development' && (
                <div className="bg-gray-100 p-2 text-xs">
                  <details>
                    <summary>Debug Info</summary>
                    <pre>{JSON.stringify(selectedApplication, null, 2)}</pre>
                  </details>
                </div>
              )}

              <div className="space-y-6">
                {/* Application Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Statut de candidature</p>
                    <div className="mt-1">
                      <Badge className={getStatusColor(selectedApplication.applicationStatus)}>
                        {selectedApplication.applicationStatus === "IN_PROGRESS" ? "En cours" :
                         selectedApplication.applicationStatus === "SUBMITTED" ? "Soumise" :
                         selectedApplication.applicationStatus === "APPROVED" ? "Approuvée" :
                         selectedApplication.applicationStatus === "REJECTED" ? "Rejetée" :
                         selectedApplication.applicationStatus === "PAID" ? "Payée" :
                         selectedApplication.applicationStatus}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Date de soumission</p>
                    <div className="mt-1">📅 {selectedApplication.submissionDate ? formatDate(selectedApplication.submissionDate) : "Non soumise"}</div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Agent assigné</p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1">
                        {selectedApplication.assignedAgent || (selectedApplication.assignedAgentId && agents.find(a => a.id === selectedApplication.assignedAgentId)) ? (
                          <div>
                            <div className="font-medium">
                              {selectedApplication.assignedAgent?.firstName || agents.find(a => a.id === selectedApplication.assignedAgentId)?.firstName} {selectedApplication.assignedAgent?.lastName || agents.find(a => a.id === selectedApplication.assignedAgentId)?.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{selectedApplication.assignedAgent?.email || agents.find(a => a.id === selectedApplication.assignedAgentId)?.email}</div>
                          </div>
                        ) : (
                          <div className="text-gray-500">Non assigné</div>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenReassignmentModal(selectedApplication)}
                      >
                        {selectedApplication.assignedAgent || selectedApplication.assignedAgentId ? "Réassigner" : "Assigner"}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Session</p>
                    <div className="mt-1">{selectedApplication.session?.name || sessions.find(s => s.id === selectedApplication.sessionId)?.name || "Non spécifiée"}</div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Candidat</p>
                    <div className="mt-1">
                      {selectedApplication.user || users.find(u => u.id === selectedApplication.userId) ? (
                        <div>
                          <div className="font-medium">
                            {selectedApplication.user?.firstName || users.find(u => u.id === selectedApplication.userId)?.firstName} {selectedApplication.user?.lastName || users.find(u => u.id === selectedApplication.userId)?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{selectedApplication.user?.email || users.find(u => u.id === selectedApplication.userId)?.email}</div>
                        </div>
                      ) : (
                        <div className="text-gray-500">User ID: {selectedApplication.userId}</div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">ID Candidature</p>
                    <div className="mt-1 font-mono">#{selectedApplication.id}</div>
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
                        {selectedApplication.primaryMajor?.name || majors.find(m => m.id === selectedApplication.primaryMajorId)?.name || "Non sélectionnée"}
                      </div>
                      {(selectedApplication.primaryMajor?.code || majors.find(m => m.id === selectedApplication.primaryMajorId)?.code) && (
                        <div className="text-sm text-gray-500">Code: {selectedApplication.primaryMajor?.code || majors.find(m => m.id === selectedApplication.primaryMajorId)?.code}</div>
                      )}
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Filière secondaire</div>
                      <div className="font-medium">
                        {selectedApplication.secondaryMajor?.name || majors.find(m => m.id === selectedApplication.secondaryMajorId)?.name || "Non sélectionnée"}
                      </div>
                      {(selectedApplication.secondaryMajor?.code || majors.find(m => m.id === selectedApplication.secondaryMajorId)?.code) && (
                        <div className="text-sm text-gray-500">Code: {selectedApplication.secondaryMajor?.code || majors.find(m => m.id === selectedApplication.secondaryMajorId)?.code}</div>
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
                        <Badge className={getStatusColor(selectedApplication.applicationStatus)}>
                          {selectedApplication.applicationStatus === "IN_PROGRESS" ? "En cours" :
                           selectedApplication.applicationStatus === "SUBMITTED" ? "Soumise" :
                           selectedApplication.applicationStatus === "APPROVED" ? "Approuvée" :
                           selectedApplication.applicationStatus === "REJECTED" ? "Rejetée" :
                           selectedApplication.applicationStatus === "PAID" ? "Payée" :
                           selectedApplication.applicationStatus}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Progression globale</div>
                      <div className="mt-1 flex items-center gap-2">
                        <Progress value={calculateProgressPercentage(selectedApplication.steps || [])} className="flex-1" />
                        <span className="text-sm font-medium">
                          {calculateProgressPercentage(selectedApplication.steps || [])}%
                        </span>
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Nombre d&apos;étapes</div>
                      <div className="font-medium">{selectedApplication.stepIds?.length || selectedApplication.steps?.length || 0} étapes</div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-sm text-gray-600">Appels</div>
                      <div className="font-medium">{selectedApplication.appealIds?.length || 0} appels</div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Steps Progress */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-lg font-medium">📋 Progression des étapes</h3>
                    <Progress value={calculateProgressPercentage(selectedApplication.steps || [])} className="flex-1" />
                    <span className="text-sm font-medium">
                      {calculateProgressPercentage(selectedApplication.steps || [])}%
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((stepNumber) => {
                      const stepStatus = getStepStatus(selectedApplication.steps || [], stepNumber)
                      const stepNames = [
                        "Informations personnelles",
                        "Informations de contact",
                        "Informations académiques",
                        "Documents",
                      ]

                      const statusText = stepStatus === "VALIDATED" ? "Validé" :
                                       stepStatus === "IN_PROGRESS" ? "En cours" :
                                       "Non commencé"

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
                      onClick={() => handleStatusChange(selectedApplication.id, "APPROVED")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approuver
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedApplication.id, "REJECTED")}
                      variant="destructive"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Rejeter
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedApplication.id, "PAID")}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Marquer payée
                    </Button>
                    <Button onClick={() => handleRevertApplication(selectedApplication.userId)} variant="outline">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Remettre en cours
                    </Button>
                    <Button onClick={() => handleResetSteps(selectedApplication.userId)} variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Réinitialiser étapes
                    </Button>
                    <Button
                      onClick={() => handleDeleteApplication(selectedApplication.id)}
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
        )}

        {/* Agent Reassignment Modal */}
        <AgentReassignmentModal
          application={reassignmentApplication}
          agents={agents}
          users={users}
          sessions={sessions}
          isOpen={!!reassignmentApplication}
          onClose={() => setReassignmentApplication(null)}
          onReassign={handleAgentAssignment}
          isLoading={assignAgentMutation.isPending || reassignAgentMutation.isPending}
        />
      </div>
    </div>
  )
}
