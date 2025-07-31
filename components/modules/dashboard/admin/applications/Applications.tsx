"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
  Search,
  Filter,
  RotateCcw,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { ApplicationsDataTable } from "./Applications-data-table"
import type { Application } from "@/types/application"
import {
  useAllApplications,
  useApproveApplication,
  useRejectApplication,
  useMarkApplicationAsPaid,
  useAssignAgent,
  useRevertApplication,
  useResetSteps,
  useDeleteApplication,
  useReassignAgent,
} from "@/hooks/useApplication"
import { useUsers } from "@/hooks/useUsers"
import { calculateProgressPercentage, formatDate, getStatusColor, getStepStatusColor, getStepStatus } from "@/lib/utils"
import { useAgents } from "@/hooks/useStaff"
import { useMajors } from "@/hooks/useMajors"
import { useSessions } from "@/hooks/useSessions"

export function AdminDashboard() {
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedAgent, setSelectedAgent] = useState("ALL")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)

  // React Query hooks
    const { data: applications = [], isLoading: applicationsIsLoading, refetch, error } = useAllApplications(selectedStatus);
  const { data: agents = [], isLoading: agentsIsLoading } = useAgents();
  const { data: majors = [], isLoading: majorsIsLoading } = useMajors();
  const { getUsers } = useUsers();
  const { data: usersData, isLoading: usersIsLoading } = getUsers;
  const users = usersData ?? [];
  const { getSessions } = useSessions();
  const { data: sessions = [], isLoading: sessionsIsLoading } = getSessions;

  const isLoading = applicationsIsLoading || usersIsLoading || agentsIsLoading || majorsIsLoading || sessionsIsLoading;

  // Debug: Log the applications data
  console.log('Applications data:', applications)
  console.log('Applications length:', applications.length)
  console.log('Is loading:', isLoading)
  console.log('Error:', error)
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
  const filteredApplications = applications.filter((app) => {
    const matchesAgent = selectedAgent === "ALL" || app.assignedAgentId?.toString() === selectedAgent
    const matchesSearch = searchTerm === "" || (
      app.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    console.log(`Filtering app ${app.id}: matchesAgent=${matchesAgent}, matchesSearch=${matchesSearch}`);
    return matchesAgent && matchesSearch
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
            <h1 className="text-3xl font-bold text-gray-900">📊 Dashboard Admin</h1>
            <p className="text-gray-600">Gestion des candidatures</p>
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

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />🔍 Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <Input
                  placeholder="Rechercher candidat..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
              </div>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="SUBMITTED">SUBMITTED</SelectItem>
                  <SelectItem value="IN_PROGRESS">IN_PROGRESS</SelectItem>
                  <SelectItem value="APPROVED">APPROVED</SelectItem>
                  <SelectItem value="REJECTED">REJECTED</SelectItem>
                  <SelectItem value="PAID">PAID</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrer par agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les agents</SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id.toString()}>
                      {agent.firstName} {agent.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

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
                  👤 Candidature #{selectedApplication.id} - {selectedApplication.user?.firstName}{" "}
                  {selectedApplication.user?.lastName}
                </DialogTitle>
                <DialogDescription>Détails complets de la candidature</DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Application Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Statut</p>
                    <div className="mt-1">
                      <Badge className={getStatusColor(selectedApplication.applicationStatus)}>
                        {selectedApplication.applicationStatus}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Date de soumission</p>
                    <div className="mt-1">📅 {formatDate(selectedApplication.submissionDate)}</div>
                  </div>
                  <div>
                    <p className="text-sm font-medium" id="agent-label">Agent assigné</p>
                    <Select
                      value={selectedApplication.assignedAgentId?.toString() || ""}
                      onValueChange={(value) => handleAgentAssignment(selectedApplication.id, Number.parseInt(value))}
                    >
                      <SelectTrigger className="mt-1" aria-labelledby="agent-label">
                        <SelectValue placeholder="Non assigné" />
                      </SelectTrigger>
                      <SelectContent>
                        {agents.map((agent) => (
                          <SelectItem key={agent.id} value={agent.id.toString()}>
                            {agent.firstName} {agent.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Session</p>
                    <div className="mt-1">{selectedApplication.session?.name || "Non spécifiée"}</div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">User ID</p>
                    <div className="mt-1">{selectedApplication.userId}</div>
                  </div>
                </div>

                <Separator />

                {/* Fields */}
                <div>
                  <p className="text-sm font-medium">Filières</p>
                  <div className="mt-1">
                    {selectedApplication.primaryMajor?.name || "Non sélectionnée"} (1ère) |{" "}
                    {selectedApplication.secondaryMajor?.name || "Non sélectionnée"} (2e)
                  </div>
                </div>

                <Separator />

                {/* Steps Progress */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <h3 className="text-lg font-medium">📋 Progression des étapes</h3>
                    <Progress value={calculateProgressPercentage(selectedApplication.steps)} className="flex-1" />
                    <span className="text-sm font-medium">
                      {calculateProgressPercentage(selectedApplication.steps)}%
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((stepNumber) => {
                      const stepStatus = getStepStatus(selectedApplication.steps, stepNumber)
                      const stepNames = [
                        "Informations personnelles",
                        "Informations de contact",
                        "Informations académiques",
                        "Documents",
                      ]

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
                          <Badge className={getStepStatusColor(stepStatus)}>{stepStatus}</Badge>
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
      </div>
    </div>
  )
}
