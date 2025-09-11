import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { applicationService } from "@/lib/applicationService";
import type { Application, ApplicationValidationDTO, ApplicationDetailsDTO, CreateApplicationRequestDTO, ApplicationSubmissionResponseDTO } from "@/types";
import { ApplicationCacheKeys, RegistrationCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";
import { toast } from "sonner";
import { isAxiosError, type AxiosError } from "axios";

export function useMyApplications() {
  return useQuery<Application[]>({
    queryKey: ApplicationCacheKeys.MyApplications,
    queryFn: applicationService.getMyApplications,
    staleTime: 0,
    refetchOnWindowFocus: true
  });
}

export function useMyApplicationById(id: number) {
  return useQuery<Application>({
    queryKey: ApplicationCacheKeys.MyApplicationById(id),
    queryFn: () => applicationService.getMyApplicationById(id),
    enabled: !!id,
  });
}

export function useMyApplicationBySession(sessionId?: number) {
  return useQuery<Application | null>({
    queryKey: ApplicationCacheKeys.MyApplicationBySession(sessionId!),
    queryFn: () => applicationService.getMyApplicationBySession(sessionId!),
    enabled: !!sessionId,
  });
}

export function useAllApplications(status?: string) {
  return useQuery<Application[]>({
    queryKey: status && status !== "all" ? ApplicationCacheKeys.All.concat([status]) : ApplicationCacheKeys.All,
    queryFn: () => {
      const statusParam = status && status !== "all" ? status : undefined;
      return applicationService.getAllApplications(statusParam);
    },
  });
}


export function useApplicationById(id: number) {
  return useQuery<Application>({
    queryKey: ApplicationCacheKeys.ById(id),
    queryFn: () => applicationService.getApplicationById(id),
    enabled: !!id,
  });
}


export function useApplicationStatuses() {
  return useQuery<string[]>({
    queryKey: ApplicationCacheKeys.Statuses,
    queryFn: applicationService.getApplicationStatuses,
  });
}


export function useAssignedApplications() {
  return useQuery<Application[]>({
    queryKey: ApplicationCacheKeys.Assigned,
    queryFn: applicationService.getAssignedApplications,
  });
}


export function useCreateApplication() {
  return useMutation({
    mutationFn: (payload: CreateApplicationRequestDTO) => applicationService.createApplication(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.MyApplications });
      toast.success("Candidature créée avec succès");
    },
    onError: (err: AxiosError<{ message?: string }>, variables) => {
      if (err.response?.status === 409) {
        toast.error("Une candidature existe déjà pour cette session.");
        if (variables?.sessionId) {
          queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.MyApplicationBySession(variables.sessionId) });
        }
      } else {
        toast.error(err?.response?.data?.message || "Erreur lors de la création de la candidature");
      }
    },
  });
}


export const useSubmitApplication = () => {
  const queryClient = useQueryClient();
  return useMutation<ApplicationSubmissionResponseDTO, Error, { id: number; primaryMajorId: number; secondaryMajorId?: number | null }>({ 
    mutationFn: async ({ id, primaryMajorId, secondaryMajorId }) => {
      try {
        return await applicationService.submitApplication(id, primaryMajorId, secondaryMajorId);
      } catch (error) {
        if (isAxiosError(error)) {
          if (error.response?.status === 400) {

            return error.response.data as ApplicationSubmissionResponseDTO;
          }
          if (error.response?.status === 409) {
            toast.warning("Cette candidature a déjà été soumise.");
            queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
            queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.MyApplications });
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

        throw error;
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.MyApplications });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.SubmissionStatus });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
  });
}

export const useIsApplicationReady = (userId: number | undefined) => {
  return useQuery({
    queryKey: ApplicationCacheKeys.IsReady(userId!),
    queryFn: () => {
      if (!userId) return Promise.resolve({ isReady: false });
      return applicationService.isReadyForSubmission(userId);
    },
    enabled: !!userId,
    refetchOnWindowFocus: true,
    refetchInterval: 30000,
    staleTime: 0
  });
};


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


export function useResetSteps() {
  return useMutation({
    mutationFn: (userId: number) => applicationService.resetSteps(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Étapes réinitialisées avec succès");
    },
  });
}


export function useReassignAgent() {
  return useMutation({
    mutationFn: ({ id, newAgentId }: { id: number; newAgentId: number }) => applicationService.reassignAgent(id, newAgentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Agent réassigné avec succès");
    },
  });
}


export function useAssignAgent() {
  return useMutation({
    mutationFn: ({ id, agentId }: { id: number; agentId: number }) => applicationService.assignAgent(id, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      toast.success("Agent assigné avec succès");
    },
  });
}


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
    queryKey: ApplicationCacheKeys.UserStepsProgress(userId),
    queryFn: () => applicationService.getUserStepsProgress(userId),
    enabled: !!userId
  });
}

export function useValidateApplication() {
  return useMutation({
    mutationFn: (validationData: ApplicationValidationDTO) => 
      applicationService.validateApplication(validationData.id, validationData.status, validationData.comment),
    onSuccess: (data, variables) => {
      toast.success(data || `Candidature ${variables.status.toLowerCase()}e avec succès`);
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.ById(variables.id) });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.Assigned });
      // Keep agent/candidate details pages in sync immediately
      queryClient.setQueryData(['applicationDetails', variables.id], (prev: ApplicationDetailsDTO | undefined) => {
        if (!prev) return prev;
        return { ...prev, application: { ...prev.application, applicationStatus: variables.status } };
      });
      queryClient.setQueryData(['myApplicationDetails', variables.id], (prev: ApplicationDetailsDTO | undefined) => {
        if (!prev) return prev;
        return { ...prev, application: { ...prev.application, applicationStatus: variables.status } };
      });
      queryClient.invalidateQueries({ queryKey: ['applicationDetails', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['myApplicationDetails', variables.id] });
      queryClient.invalidateQueries({ queryKey: ApplicationCacheKeys.MyApplications });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la validation de la candidature");
    },
  });
}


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

/**
 * Hook to get complete application details for agent validation
 */
export function useApplicationDetails(id: number) {
  return useQuery<ApplicationDetailsDTO>({
    queryKey: ['applicationDetails', id],
    queryFn: () => applicationService.getApplicationDetails(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Candidate-owned details (ownership enforced in backend)
 */
export function useMyApplicationDetails(id: number) {
  return useQuery<ApplicationDetailsDTO>({
    queryKey: ['myApplicationDetails', id],
    queryFn: () => applicationService.getMyApplicationDetails(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}