"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
} from "lucide-react"
import { ApplicationsDataTable } from "./Applications-data-table"
import { AgentReassignmentModal } from "./Agent-reassignment-modal"
import { ApplicationDetailModal } from "./Application-detail-modal"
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
          <ApplicationDetailModal 
            application={selectedApplication}
            users={users}
            agents={agents}
            majors={majors}
            sessions={sessions}
            onClose={() => setSelectedApplication(null)}
            onOpenReassignmentModal={handleOpenReassignmentModal}
            onStatusChange={handleStatusChange}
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
      </div>
    </div>
  )
}
