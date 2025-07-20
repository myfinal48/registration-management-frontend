import { useQuery, useMutation } from "@tanstack/react-query";
import { applicationService } from "@/services/applicationService";
import type { CandidateApplication, CreateApplicationRequestDTO } from "@/types";
import { ApplicationCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";
import { toast } from "sonner";

// Toujours retourner la liste la plus fraîche des candidatures
export function useMyApplications() {
  return useQuery<CandidateApplication[]>({
    queryKey: ["my-applications"],
    queryFn: applicationService.getMyApplications,
    staleTime: 0, // Jamais de cache, toujours frais
    refetchOnWindowFocus: true, // Refetch automatique si l'utilisateur revient sur l'onglet
  });
}

export function useMyApplicationById(id: number) {
  return useQuery<CandidateApplication>({
    queryKey: ["my-application", id],
    queryFn: () => applicationService.getMyApplicationById(id),
    enabled: !!id,
  });
}

export function useCreateAndSubmitApplication() {

  return useMutation({
    mutationFn: (payload: CreateApplicationRequestDTO) => applicationService.createAndSubmitApplication(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      toast.success("Candidature créée et soumise avec succès");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la création de la candidature");
    },
  });
}

// Hook pour récupérer toutes les candidatures (optionnellement par status)
export function useAllApplications(status?: string) {
  return useQuery<CandidateApplication[]>({
    queryKey: status ? ApplicationCacheKeys.All.concat([status]) : ApplicationCacheKeys.All,
    queryFn: () => applicationService.getAllApplications(status),
  });
}

// Hook pour récupérer une candidature par ID
export function useApplicationById(id: number) {
  return useQuery<CandidateApplication>({
    queryKey: ApplicationCacheKeys.ById(id),
    queryFn: () => applicationService.getApplicationById(id),
    enabled: !!id,
  });
}

// Hook pour récupérer les statuts possibles
export function useApplicationStatuses() {
  return useQuery<string[]>({
    queryKey: ApplicationCacheKeys.Statuses,
    queryFn: applicationService.getApplicationStatuses,
  });
}

// Hook pour récupérer les candidatures assignées
export function useAssignedApplications() {
  return useQuery<CandidateApplication[]>({
    queryKey: ApplicationCacheKeys.Assigned,
    queryFn: applicationService.getAssignedApplications,
  });
}

// Hook pour créer une candidature
export function useCreateApplication() {

  return useMutation({
    mutationFn: (payload: CreateApplicationRequestDTO) => applicationService.createApplication(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Candidature créée avec succès");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la création de la candidature");
    },
  });
}

// Hook pour soumettre une candidature
export function useSubmitApplication() {

  return useMutation({
    mutationFn: () => applicationService.submitApplication(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Candidature soumise avec succès");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la soumission de la candidature");
    },
  });
}

// Hook pour revert une candidature
export function useRevertApplication() {

  return useMutation({
    mutationFn: (userId: number) => applicationService.revertApplication(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
    },
  });
}

// Hook pour reset les étapes d'une candidature
export function useResetSteps() {

  return useMutation({
    mutationFn: (userId: number) => applicationService.resetSteps(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
    },
  });
}

// Hook pour créer une candidature vide
export function useCreateApplicationEmpty() {

  return useMutation({
    mutationFn: () => applicationService.createApplicationEmpty(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
    },
  });
}

// Hook pour réassigner un agent
export function useReassignAgent() {

  return useMutation({
    mutationFn: ({ id, newAgentId }: { id: number; newAgentId: number }) => applicationService.reassignAgent(id, newAgentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
    },
  });
}

// Hook pour assigner un agent
export function useAssignAgent() {

  return useMutation({
    mutationFn: ({ id, agentId }: { id: number; agentId: number }) => applicationService.assignAgent(id, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
    },
  });
} 