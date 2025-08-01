"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Search, User, UserCheck, Users } from "lucide-react"
import type { Application } from "@/types/application"
import { getStatusColor } from "@/lib/utils"

interface Agent {
  id: number
  firstName: string
  lastName: string
  email: string
}

interface AgentReassignmentModalProps {
  application: Application | null
  agents: Agent[]
  users?: Agent[]
  sessions?: { id: number; name: string }[]
  isOpen: boolean
  onClose: () => void
  onReassign: (applicationId: number, agentId: number) => void
  isLoading?: boolean
}

export function AgentReassignmentModal({
  application,
  agents,
  users = [],
  sessions = [],
  isOpen,
  onClose,
  onReassign,
  isLoading = false,
}: Readonly<AgentReassignmentModalProps>) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return "En cours"
      case "SUBMITTED":
        return "Soumise"
      case "APPROVED":
        return "Approuvée"
      case "REJECTED":
        return "Rejetée"
      case "PAID":
        return "Payée"
      default:
        return status
    }
  }

  // Filter agents based on search term
  const filteredAgents = useMemo(() => {
    if (!searchTerm) return agents

    return agents.filter(
      (agent) =>
        `${agent.firstName} ${agent.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [agents, searchTerm])

  // Reset selectedAgentId when search changes and current selection is not in filtered results
    useEffect(() => {
    if (selectedAgent && !filteredAgents.find(agent => agent.id === selectedAgent.id)) {
      setSelectedAgent(null)
    }
  }, [filteredAgents, selectedAgent])

  // Reset form when modal opens/closes
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSearchTerm("")
      setSelectedAgent(null)
      onClose()
    }
  }

  const handleReassign = () => {
        if (!application || !selectedAgent) return

    onReassign(application.id, selectedAgent.id)
    handleOpenChange(false)
  }

  const currentAgent = useMemo(() => {
    if (!application?.assignedAgentId) return null
    return agents.find(agent => agent.id === application.assignedAgentId) || null
  }, [application, agents])
  

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {currentAgent ? "Réassigner un agent" : "Assigner un agent"}
          </DialogTitle>
          <DialogDescription>
            {currentAgent 
              ? `Réassigner un nouvel agent pour la candidature #${application?.id}` 
              : `Assigner un agent pour la candidature #${application?.id}`
            }
          </DialogDescription>
        </DialogHeader>

        {application && (
          <div className="space-y-6">
            {/* Application Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium mb-3">📄 Informations de la candidature</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Candidat</Label>
                  <div className="mt-1 font-medium">
                    {application.user?.firstName && application.user?.lastName
                      ? `${application.user.firstName} ${application.user.lastName}`
                      : users.find(u => u.id === application.userId)
                      ? `${users.find(u => u.id === application.userId)?.firstName} ${users.find(u => u.id === application.userId)?.lastName}`
                      : `User ID: ${application.userId}`}
                  </div>
                  <div className="text-sm text-gray-500">{application.user?.email || users.find(u => u.id === application.userId)?.email || "Email non disponible"}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Statut</Label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(application.applicationStatus)}>
                      {getStatusDisplay(application.applicationStatus)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Session</Label>
                  <div className="mt-1 font-medium">{application.session?.name || sessions.find(s => s.id === application.sessionId)?.name || "Non spécifiée"}</div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Current Agent */}
            <div>
              <h3 className="text-lg font-medium mb-3">👥 Agent actuellement assigné</h3>
              <div className="p-4 border rounded-lg bg-blue-50">
                <div className="flex items-center gap-3">
                  <User className="h-6 w-6 text-blue-600" />
                  <div>
                    <div className="font-medium text-lg">
                      {currentAgent ? `${currentAgent.firstName} ${currentAgent.lastName}` : "Aucun agent assigné"}
                    </div>
                    {currentAgent && (
                      <>
                        <div className="text-sm text-gray-600">{currentAgent.email}</div>
                        <div className="text-xs text-blue-600 mt-1">Agent actuel</div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Agent Search and Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">🔍 Sélectionner un nouvel agent</h3>
              
              <div>
                <Label htmlFor="agent-search" className="text-sm font-medium">
                  Rechercher un agent par nom ou email
                </Label>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="agent-search"
                    placeholder="Tapez le nom ou l'email de l'agent..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {searchTerm && (
                  <div className="text-sm text-gray-500 mt-1">
                    {filteredAgents.length} agent(s) trouvé(s)
                  </div>
                )}
              </div>

              {/* Liste des résultats de recherche */}
              {searchTerm && filteredAgents.length > 0 && (
                <div className="mt-4 border rounded-lg max-h-60 overflow-y-auto">
                  {filteredAgents.map((agent) => (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setSelectedAgent(agent)}
                      className="flex items-center gap-3 p-3 w-full text-left cursor-pointer hover:bg-gray-100 border-b last:border-b-0"
                    >
                      <User className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium">{agent.firstName} {agent.lastName}</div>
                        <div className="text-sm text-gray-500">{agent.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Selected Agent Preview */}
              {selectedAgent && (
                <div className="p-4 border rounded-lg bg-green-50">
                  <h4 className="text-sm font-medium text-gray-600 mb-2">✅ Nouvel agent sélectionné</h4>
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-6 w-6 text-green-600" />
                    <div>
                      <div className="font-medium text-lg">
                        {selectedAgent.firstName} {selectedAgent.lastName}
                      </div>
                      <div className="text-sm text-gray-600">{selectedAgent.email}</div>
                      <div className="text-xs text-green-600 mt-1">Prêt à être assigné</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator />

            {/* Warning if same agent */}
                        {selectedAgent && selectedAgent.id === currentAgent?.id && (
              <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-200">
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚠️</span>
                  <div>
                    <div className="font-medium">Agent déjà assigné</div>
                    <div>Vous avez sélectionné l&apos;agent actuellement assigné. Veuillez choisir un autre agent.</div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between items-center pt-4">
              <div className="text-sm text-gray-500">
                                {selectedAgent && selectedAgent.id !== currentAgent?.id && (
                  <span>ℹ️ L&apos;agent sera notifié de cette assignation</span>
                )}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
                  Annuler
                </Button>
                <Button
                  onClick={handleReassign}
                                    disabled={!selectedAgent || isLoading || selectedAgent.id === currentAgent?.id}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {currentAgent ? "Réassignation..." : "Assignation..."}
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-4 w-4 mr-2" />
                      {currentAgent ? "Réassigner l&apos;agent" : "Assigner l&apos;agent"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
