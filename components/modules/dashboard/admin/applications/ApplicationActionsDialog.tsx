"use client";

import * as React from "react";
import { CandidateApplication } from "@/types/application";
import { User } from "@/types/user";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  useAssignAgent, 
  useReassignAgent, 
  useRevertApplication, 
  useResetSteps,
  useApproveApplication,
  useRejectApplication,
  useMarkApplicationAsPaid
} from "@/hooks/useApplication";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "sonner";

interface ApplicationActionsDialogProps {
  application: CandidateApplication;
  actionType: string;
  agents: User[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApplicationActionsDialog({
  application,
  actionType,
  agents,
  open,
  onOpenChange
}: ApplicationActionsDialogProps) {
  const [selectedAgentId, setSelectedAgentId] = React.useState<string>("");
  const [reason, setReason] = React.useState<string>("");

  const assignAgentMutation = useAssignAgent();
  const reassignAgentMutation = useReassignAgent();
  const revertApplicationMutation = useRevertApplication();
  const resetStepsMutation = useResetSteps();

  const isLoading = 
    assignAgentMutation.isPending ||
    reassignAgentMutation.isPending ||
    revertApplicationMutation.isPending ||
    resetStepsMutation.isPending;

  // Filtrer les agents disponibles (exclure l'agent actuellement assigné pour la réassignation)
  const availableAgents = React.useMemo(() => {
    if (actionType === "reassign" && application.assignedAgent) {
      return agents.filter(agent => agent.id !== application.assignedAgent?.id);
    }
    return agents.filter(agent => agent.role === "AGENT" || agent.role === "ADMIN");
  }, [agents, actionType, application.assignedAgent]);

  const handleSubmit = async () => {
    try {
      switch (actionType) {
        case "assign":
          if (!selectedAgentId) {
            toast.error("Veuillez sélectionner un agent");
            return;
          }
          await assignAgentMutation.mutateAsync({
            id: application.id,
            agentId: parseInt(selectedAgentId)
          });
          break;

        case "reassign":
          if (!selectedAgentId) {
            toast.error("Veuillez sélectionner un nouvel agent");
            return;
          }
          await reassignAgentMutation.mutateAsync({
            id: application.id,
            newAgentId: parseInt(selectedAgentId)
          });
          break;

        case "revert":
          await revertApplicationMutation.mutateAsync(application.user.id);
          break;

        case "resetSteps":
          await resetStepsMutation.mutateAsync(application.user.id);
          break;

        case "approve":
          // TODO: Implémenter l'approbation
          toast.info("Fonctionnalité d'approbation à implémenter");
          break;

        case "reject":
          // TODO: Implémenter le rejet
          toast.info("Fonctionnalité de rejet à implémenter");
          break;

        case "markPaid":
          // TODO: Implémenter le marquage comme payé
          toast.info("Fonctionnalité de marquage comme payé à implémenter");
          break;

        default:
          toast.error("Action non reconnue");
          return;
      }

      onOpenChange(false);
      setSelectedAgentId("");
      setReason("");
    } catch (error) {
      console.error("Erreur lors de l'action:", error);
    }
  };

  const getDialogContent = () => {
    switch (actionType) {
      case "assign":
        return {
          title: "Assigner un agent",
          description: `Assigner un agent à la candidature de ${application.user.firstName} ${application.user.lastName}`,
          showAgentSelect: true,
          showReason: false
        };

      case "reassign":
        return {
          title: "Réassigner l'agent",
          description: `Réassigner la candidature de ${application.user.firstName} ${application.user.lastName} à un autre agent`,
          showAgentSelect: true,
          showReason: true
        };

      case "revert":
        return {
          title: "Remettre en cours",
          description: `Remettre la candidature de ${application.user.firstName} ${application.user.lastName} en cours de traitement`,
          showAgentSelect: false,
          showReason: true
        };

      case "resetSteps":
        return {
          title: "Réinitialiser les étapes",
          description: `Réinitialiser toutes les étapes de la candidature de ${application.user.firstName} ${application.user.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "approve":
        return {
          title: "Approuver la candidature",
          description: `Approuver la candidature de ${application.user.firstName} ${application.user.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "reject":
        return {
          title: "Rejeter la candidature",
          description: `Rejeter la candidature de ${application.user.firstName} ${application.user.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "markPaid":
        return {
          title: "Marquer comme payée",
          description: `Marquer la candidature de ${application.user.firstName} ${application.user.lastName} comme payée`,
          showAgentSelect: false,
          showReason: false
        };

      default:
        return {
          title: "Action",
          description: "Action sur la candidature",
          showAgentSelect: false,
          showReason: false
        };
    }
  };

  const content = getDialogContent();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{content.title}</DialogTitle>
          <DialogDescription>{content.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Informations sur la candidature */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
            <div>
              <Label className="text-sm font-medium">Candidature</Label>
              <p className="text-sm">#{application.id}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Statut actuel</Label>
              <p className="text-sm">{application.applicationStatus}</p>
            </div>
            {application.assignedAgent && (
              <div className="col-span-2">
                <Label className="text-sm font-medium">Agent actuel</Label>
                <p className="text-sm">
                  {application.assignedAgent.firstName} {application.assignedAgent.lastName}
                </p>
              </div>
            )}
          </div>

          {/* Sélection d'agent */}
          {content.showAgentSelect && (
            <div className="grid gap-2">
              <Label htmlFor="agent">
                {actionType === "reassign" ? "Nouvel agent" : "Agent à assigner"}
              </Label>
              <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un agent" />
                </SelectTrigger>
                <SelectContent>
                  {availableAgents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id.toString()}>
                      {agent.firstName} {agent.lastName} ({agent.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Raison/Commentaire */}
          {content.showReason && (
            <div className="grid gap-2">
              <Label htmlFor="reason">
                {actionType === "reject" ? "Raison du rejet" : "Commentaire (optionnel)"}
              </Label>
              <Textarea
                id="reason"
                placeholder={
                  actionType === "reject" 
                    ? "Expliquez la raison du rejet..." 
                    : "Ajoutez un commentaire..."
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading && <LoadingSpinner className="mr-2 h-4 w-4" />}
            Confirmer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}