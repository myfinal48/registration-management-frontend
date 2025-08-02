import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { ApplicationSubmissionResponseDTO, Application, CreateApplicationRequestDTO } from "@/types";
import { applicationService } from "@/services/applicationService";
import { ApplicationCacheKeys, RegistrationCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";
import { toast } from "sonner";
import type { AxiosError } from "axios";

// Toujours retourner la liste la plus fraîche des candidatures
export function useMyApplications() {
  return useQuery<Application[]>({
    queryKey: ["my-applications"],
    queryFn: applicationService.getMyApplications,
    staleTime: 0, // Jamais de cache, toujours frais
    refetchOnWindowFocus: true, // Refetch automatique si l'utilisateur revient sur l'onglet
  });
}

export function useMyApplicationById(id: number) {
  return useQuery<Application>({
    queryKey: ["my-application", id],
    queryFn: () => applicationService.getMyApplicationById(id),
    enabled: !!id,
  });
}

export function useMyApplicationBySession(sessionId?: number) {
  return useQuery<Application | null>({
    queryKey: ["my-application-session", sessionId],
    queryFn: () => applicationService.getMyApplicationBySession(sessionId!),
    enabled: !!sessionId,
  });
}

// Hook pour récupérer toutes les candidatures (optionnellement par status)
export function useAllApplications(status?: string) {
  console.log('useAllApplications called with status:', status);
  return useQuery<Application[]>({
    queryKey: status && status !== "all" ? ApplicationCacheKeys.All.concat([status]) : ApplicationCacheKeys.All,
    queryFn: () => {
      const statusParam = status && status !== "all" ? status : undefined;
      console.log('Calling applicationService.getAllApplications with:', statusParam);
      return applicationService.getAllApplications(statusParam);
    },
  });
}

// Hook pour récupérer une candidature par ID
export function useApplicationById(id: number) {
  return useQuery<Application>({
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
  return useQuery<Application[]>({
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
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      toast.success("Candidature créée avec succès");
    },
    onError: (err: AxiosError<{ message?: string }>, variables) => {
      if (err.response?.status === 409) {
        toast.error("Une candidature existe déjà pour cette session.");
        if (variables?.sessionId) {
          queryClient.invalidateQueries({ queryKey: ["my-application-session", variables.sessionId] });
        }
      } else {
        toast.error(err?.response?.data?.message || "Erreur lors de la création de la candidature");
      }
    },
  });
}

// Hook pour soumettre une candidature
export const useSubmitApplication = () => {
  const queryClient = useQueryClient();
  return useMutation<ApplicationSubmissionResponseDTO, Error, { id: number; primaryMajorId: number; secondaryMajorId?: number | null }>({ 
    mutationFn: async ({ id, primaryMajorId, secondaryMajorId }) => {
      try {
        return await applicationService.submitApplication(id, primaryMajorId, secondaryMajorId);
      } catch (error) {
        if (isAxiosError(error)) {
          if (error.response?.status === 400) {
            // Pour les erreurs 400, nous considérons que c'est une réponse attendue
            // qui contient la liste des champs manquants.
            return error.response.data as ApplicationSubmissionResponseDTO;
          }
          if (error.response?.status === 409) {
            // Erreur 409 : candidature déjà soumise
            toast.warning("Cette candidature a déjà été soumise.");
            // Invalider les caches pour rafraîchir les données
            queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
            queryClient.invalidateQueries({ queryKey: ["my-applications"] });
            // Retourner une réponse de succès simulée
            return {
              readyForSubmission: true,
              message: "Candidature déjà soumise",
              missing: [],
              steps: [],
              documents: [],
              majors: []
            } as ApplicationSubmissionResponseDTO;
          }
        }
        // Pour toutes les autres erreurs, nous les propageons.
        throw error;
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      queryClient.invalidateQueries({ queryKey: ["submission-status"] });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      
      // Ne pas afficher de toast de succès si c'est déjà soumis
      if (response.message !== "Candidature déjà soumise") {
        toast.success(response.message || "Candidature soumise avec succès !");
      }
    },
    onError: (error: Error) => {
      if (isAxiosError(error)) {
        // Ne pas afficher d'erreur pour 409 car c'est déjà géré dans mutationFn
        if (error.response?.status !== 409) {
          toast.error(error.response?.data?.message || "Une erreur est survenue lors de la soumission.");
        }
      } else {
        toast.error(error.message || "Une erreur est survenue lors de la soumission.");
      }
    },
  });
}

// Hook pour vérifier si la candidature est prête pour la soumission
export const useIsApplicationReady = (userId: number | undefined) => {
  return useQuery({
    queryKey: ["is-application-ready", userId],
    queryFn: () => {
      if (!userId) return Promise.resolve({ isReady: false });
      return applicationService.isReadyForSubmission(userId);
    },
    enabled: !!userId, // La requête ne s'exécute que si userId est défini
    refetchOnWindowFocus: true, // Rafraîchit quand l'utilisateur revient sur la page
    refetchInterval: 30000, // Rafraîchit toutes les 30 secondes
    staleTime: 0, // Considère les données comme périmées immédiatement
  });
};

// Hook pour revert une candidature
export function useRevertApplication() {
  return useMutation({
    mutationFn: (userId: number) => applicationService.revertApplication(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      toast.success("Candidature remise en cours");
    },
  });
}

// Hook pour reset les étapes d'une candidature
export function useResetSteps() {
  return useMutation({
    mutationFn: (userId: number) => applicationService.resetSteps(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Étapes réinitialisées avec succès");
    },
  });
}

// Hook pour réassigner un agent
export function useReassignAgent() {
  return useMutation({
    mutationFn: ({ id, newAgentId }: { id: number; newAgentId: number }) => applicationService.reassignAgent(id, newAgentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Agent réassigné avec succès");
    },
  });
}

// Hook pour assigner un agent
export function useAssignAgent() {
  return useMutation({
    mutationFn: ({ id, agentId }: { id: number; agentId: number }) => applicationService.assignAgent(id, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Agent assigné avec succès");
    },
  });
}

// Hook pour supprimer une candidature
export function useDeleteApplication() {
  return useMutation({
    mutationFn: (id: number) => applicationService.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      toast.success("Candidature supprimée avec succès");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la suppression de la candidature");
    },
  });
}

// Hook pour approuver une candidature
export function useApproveApplication() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) => applicationService.approveApplication(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Candidature approuvée avec succès");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors de l'approbation de la candidature");
    },
  });
}

// Hook pour rejeter une candidature
export function useRejectApplication() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => applicationService.rejectApplication(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Candidature rejetée");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors du rejet de la candidature");
    },
  });
}

// Hook pour marquer une candidature comme payée
export function useMarkApplicationAsPaid() {
  return useMutation({
    mutationFn: (id: number) => applicationService.markApplicationAsPaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Candidature marquée comme payée");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors du marquage comme payée");
    },
  });
}

export function useUserStepsProgress(userId: number) {
  return useQuery({
    queryKey: ["user-steps-progress", userId],
    queryFn: () => applicationService.getUserStepsProgress(userId),
    enabled: !!userId, // Réactiver pour utiliser l'endpoint /steps/progress
  });
}

// Hook pour valider/rejeter une candidature avec le nouvel endpoint
export function useValidateApplication() {
  return useMutation({
    mutationFn: ({ id, status, comment }: { id: number; status: 'APPROVED' | 'REJECTED'; comment?: string }) => 
      applicationService.validateApplication(id, status, comment),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      const message = variables.status === 'APPROVED' ? 'Candidature approuvée avec succès' : 'Candidature rejetée';
      toast.success(message);
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la validation de la candidature");
    },
  });
}

// Hook pour forcer la soumission d'une candidature (ADMIN seulement)
export function useForceSubmitApplication() {
  return useMutation({
    mutationFn: ({ id, primaryMajorId, secondaryMajorId }: { id: number; primaryMajorId: number; secondaryMajorId?: number }) => 
      applicationService.forceSubmitApplication(id, primaryMajorId, secondaryMajorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      toast.success("Candidature soumise avec succès (forcée par ADMIN)");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la soumission forcée de la candidature");
    },
  });
}