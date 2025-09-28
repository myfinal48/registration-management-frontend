"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Application } from "@/types/application";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  useAssignAgent, 
  useReassignAgent, 
  useRevertApplication, 
  useResetSteps,
} from "@/hooks/useApplication";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useApplicationToasts } from "@/hooks/useApplicationToasts";

type ActionType = 'assign' | 'reassign' | 'revert' | 'resetSteps' | 'approve' | 'reject' | 'markPaid' | 'unknown';

interface ApplicationActionsDialogProps {
  application: Application;
  actionType: string;
  agents: User[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formSchema = z.object({
  agentId: z.string().optional(),
  reason: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function ApplicationActionsDialog({application, actionType, agents, open, onOpenChange}: Readonly<ApplicationActionsDialogProps>) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      agentId: "",
      reason: "",
    },
  });

  const assignAgentMutation = useAssignAgent();
  const reassignAgentMutation = useReassignAgent();
  const revertApplicationMutation = useRevertApplication();
  const resetStepsMutation = useResetSteps();
  const { showActionToast } = useApplicationToasts();

  const isLoading = 
    assignAgentMutation.isPending ||
    reassignAgentMutation.isPending ||
    revertApplicationMutation.isPending ||
    resetStepsMutation.isPending;

  const availableAgents = React.useMemo(() => {
    if (actionType === "reassign" && application.assignedAgent) {
      return agents.filter(agent => agent.id !== application.assignedAgent?.id);
    }
    return agents.filter(agent => agent.role === "AGENT" || agent.role === "ADMIN");
  }, [agents, actionType, application.assignedAgent]);

  const handleSubmit = async (data: FormData) => {
    try {
      switch (actionType) {
        case "assign":
          if (!data.agentId) {
            showActionToast('error', 'assign', 'Veuillez sélectionner un agent');
            return;
          }
          await assignAgentMutation.mutateAsync({
            id: application.id,
            agentId: parseInt(data.agentId)
          });
          showActionToast('success', 'assign');
          break;

        case "reassign":
          if (!data.agentId) {
            showActionToast('error', 'reassign', 'Veuillez sélectionner un nouvel agent');
            return;
          }
          await reassignAgentMutation.mutateAsync({
            id: application.id,
            newAgentId: parseInt(data.agentId)
          });
          showActionToast('success', 'reassign');
          break;

        case "revert":
          await revertApplicationMutation.mutateAsync(application.userId);
          showActionToast('success', 'revert');
          break;

        case "resetSteps":
          await resetStepsMutation.mutateAsync(application.userId);
          showActionToast('success', 'resetSteps');
          break;

        case "approve":
          showActionToast('info', 'approve', 'Fonctionnalité à implémenter');
          break;

        case "reject":
          showActionToast('info', 'reject', 'Fonctionnalité à implémenter');
          break;

        case "markPaid":
          showActionToast('info', 'markPaid', 'Fonctionnalité à implémenter');
          break;

        default:
          showActionToast('error', 'unknown', 'Action non reconnue');
          return;
      }

      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error('Erreur lors de l\'action:', error);
      showActionToast('error', actionType as ActionType, 'Une erreur est survenue');
    }
  };

  const getDialogContent = () => {
    switch (actionType) {
      case "assign":
        return {
          title: "Assigner un agent",
          description: `Assigner un agent à la candidature de ${application.user?.firstName} ${application.user?.lastName}`,
          showAgentSelect: true,
          showReason: false
        };

      case "reassign":
        return {
          title: "Réassigner l'agent",
          description: `Réassigner la candidature de ${application.user?.firstName} ${application.user?.lastName} à un autre agent`,
          showAgentSelect: true,
          showReason: true
        };

      case "revert":
        return {
          title: "Remettre en cours",
          description: `Remettre la candidature de ${application.user?.firstName} ${application.user?.lastName} en cours de traitement`,
          showAgentSelect: false,
          showReason: true
        };

      case "resetSteps":
        return {
          title: "Réinitialiser les étapes",
          description: `Réinitialiser toutes les étapes de la candidature de ${application.user?.firstName} ${application.user?.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "approve":
        return {
          title: "Approuver la candidature",
          description: `Approuver la candidature de ${application.user?.firstName} ${application.user?.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "reject":
        return {
          title: "Rejeter la candidature",
          description: `Rejeter la candidature de ${application.user?.firstName} ${application.user?.lastName}`,
          showAgentSelect: false,
          showReason: true
        };

      case "markPaid":
        return {
          title: "Marquer comme payée",
          description: `Marquer la candidature de ${application.user?.firstName} ${application.user?.lastName} comme payée`,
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <p className="text-sm font-medium">Candidature</p>
                  <p className="text-sm">{application.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Statut actuel</p>
                  <p className="text-sm">{application.applicationStatus}</p>
                </div>
                {application.assignedAgent && (
                  <div className="col-span-2">
                    <p className="text-sm font-medium">Agent actuel</p>
                    <p className="text-sm">
                      {application.assignedAgent?.firstName} {application.assignedAgent?.lastName}
                    </p>
                  </div>
                )}
              </div>

              {content.showAgentSelect && (
                <FormField
                  control={form.control}
                  name="agentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {actionType === "reassign" ? "Nouvel agent" : "Agent à assigner"}
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un agent" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableAgents.map((agent) => (
                            <SelectItem key={agent.id} value={agent.id.toString()}>
                              {agent.firstName} {agent.lastName} ({agent.email})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {content.showReason && (
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {actionType === "reject" ? "Raison du rejet" : "Commentaire (optionnel)"}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={
                            actionType === "reject" 
                              ? "Expliquez la raison du rejet..." 
                              : "Ajoutez un commentaire..."
                          }
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={isLoading}>
                Annuler
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <LoadingSpinner/>}
                Confirmer
              </Button>
            </DialogFooter>
          </form>
        </Form>


      </DialogContent>
    </Dialog>
  );
}