"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Search,
  Users,
} from "lucide-react"
import { ApplicationsDataTable } from "./Applications-data-table"
import { AgentReassignmentModal } from "./Agent-reassignment-modal"
import { ApplicationDetailModal } from "./Application-detail-modal"
import type { Application } from "@/types/application"
import {
  useAllApplications,
  useApproveApplication,
  useMarkApplicationAsPaid,
  useAssignAgent,
  useReassignAgent,
  useRevertApplication,
  useResetSteps,
  useDeleteApplication,
  useValidateApplication,
  useForceSubmitApplication,
} from "@/hooks/useApplication"
import { useUsers } from "@/hooks/useUsers"
import { useAgents } from "@/hooks/useStaff"
import { useMajors } from "@/hooks/useMajors"
import { useSessions } from "@/hooks/useSessions"

export function AdminDashboard() {
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [reassignmentApplication, setReassignmentApplication] = useState<Application | null>(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; applicationId: number | null }>({ isOpen: false, applicationId: null })
  const [rejectModal, setRejectModal] = useState<{ isOpen: boolean; applicationId: number | null }>({ isOpen: false, applicationId: null })
  const [rejectReason, setRejectReason] = useState("")
  const [agentsModal, setAgentsModal] = useState(false)
  const [agentSearch, setAgentSearch] = useState("")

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
  const markAsPaidMutation = useMarkApplicationAsPaid()
  const assignAgentMutation = useAssignAgent()
  const reassignAgentMutation = useReassignAgent()
  const revertApplicationMutation = useRevertApplication()
  const resetStepsMutation = useResetSteps()
  const deleteApplicationMutation = useDeleteApplication()
  const validateApplicationMutation = useValidateApplication()
  const forceSubmitApplicationMutation = useForceSubmitApplication()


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
    setRejectModal({ isOpen: true, applicationId })
    setRejectReason("")
  }

  const confirmReject = async () => {
    if (rejectModal.applicationId) {
      try {
        await validateApplicationMutation.mutateAsync({ 
          id: rejectModal.applicationId, 
          status: 'REJECTED',
          comment: rejectReason || "Aucune raison spécifiée" 
        })
        setRejectModal({ isOpen: false, applicationId: null })
        setRejectReason("")
      } catch {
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
    setDeleteConfirmation({ isOpen: true, applicationId })
  }

  const confirmDelete = async () => {
    if (deleteConfirmation.applicationId) {
      try {
        await deleteApplicationMutation.mutateAsync(deleteConfirmation.applicationId)
        setDeleteConfirmation({ isOpen: false, applicationId: null })
      } catch {
      }
    }
  }

  const handleForceSubmitApplication = async (applicationId: number) => {
    try {
      const application = applications.find((app) => app.id === applicationId)
      if (!application) {
        toast.error("Candidature non trouvée")
        return
      }

      // Utiliser les filières déjà sélectionnées ou demander à l'utilisateur
      const primaryMajorId = application.primaryMajorId
      const secondaryMajorId = application.secondaryMajorId

      if (!primaryMajorId) {
        toast.error("Aucune filière principale sélectionnée")
        return
      }

      await forceSubmitApplicationMutation.mutateAsync({ 
        id: applicationId, 
        primaryMajorId,
        secondaryMajorId: secondaryMajorId || undefined
      })
    } catch {
      // Error handling is done in the hook
    }
  }

  const handleValidateApplication = async (applicationId: number, status: 'APPROVED' | 'REJECTED', comment?: string) => {
    if (status === 'REJECTED') {
      // Pour le rejet, utiliser le modal existant
      setRejectModal({ isOpen: true, applicationId })
      setRejectReason(comment || "")
    } else {
      // Pour l'approbation, valider directement
      try {
        await validateApplicationMutation.mutateAsync({ id: applicationId, status, comment })
      } catch {
      }
    }
  }

  const filteredAgents = agents.filter(agent => 
    `${agent.firstName} ${agent.lastName}`.toLowerCase().includes(agentSearch.toLowerCase())
  )


  return (
    <div className="min-h-scree">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">📊 Gestion des candidatures</h1>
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
          onOpenAgentsModal={() => setAgentsModal(true)}
        />

        {/* Application Detail Modal */}
        {selectedApplication && (
          <ApplicationDetailModal 
            application={selectedApplication}
            users={users}
            agents={agents}
            majors={majors}
            sessions={sessions}
            onClose={() => setSelectedApplication(null)}
            onOpenReassignmentModal={handleOpenReassignmentModal}
            onStatusChange={handleStatusChange}
            onValidateApplication={handleValidateApplication}
            onForceSubmitApplication={handleForceSubmitApplication}
            onRevertApplication={handleRevertApplication}
            onResetSteps={handleResetSteps}
            onDeleteApplication={handleDeleteApplication}
          />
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

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteConfirmation.isOpen} onOpenChange={(open) => !open && setDeleteConfirmation({ isOpen: false, applicationId: null })}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                Confirmer la suppression
              </DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir supprimer cette candidature ? Cette action est irréversible.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button 
                variant="outline" 
                onClick={() => setDeleteConfirmation({ isOpen: false, applicationId: null })}
              >
                Annuler
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDelete}
                disabled={deleteApplicationMutation.isPending}
              >
                {deleteApplicationMutation.isPending ? "Suppression..." : "Supprimer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Rejection Modal */}
        <Dialog open={rejectModal.isOpen} onOpenChange={(open) => !open && setRejectModal({ isOpen: false, applicationId: null })}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                Rejeter la candidature
              </DialogTitle>
              <DialogDescription>
                Veuillez indiquer la raison du rejet de cette candidature.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="reject-reason">Raison du rejet</Label>
                <Textarea
                  id="reject-reason"
                  placeholder="Expliquez pourquoi cette candidature est rejetée..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="mt-2 min-h-[100px]"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button 
                variant="outline" 
                onClick={() => setRejectModal({ isOpen: false, applicationId: null })}
              >
                Annuler
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmReject}
                disabled={validateApplicationMutation.isPending}
              >
                {validateApplicationMutation.isPending ? "Rejet..." : "Rejeter"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Agents Modal */}
        <Dialog open={agentsModal} onOpenChange={setAgentsModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Liste des agents
              </DialogTitle>
              <DialogDescription>
                {agents.length} agent(s) disponible(s)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un agent par nom..."
                  value={agentSearch}
                  onChange={(e) => setAgentSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {filteredAgents.map((agent) => (
                  <div key={agent.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div>
                      <div className="font-medium">{agent.firstName} {agent.lastName}</div>
                      <div className="text-sm text-gray-500">{agent.email}</div>
                    </div>
                  </div>
                ))}
                {filteredAgents.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Aucun agent trouvé
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
