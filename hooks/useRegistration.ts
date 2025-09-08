import { useMutation, useQuery  } from "@tanstack/react-query"
import { registrationService } from "@/services/registrationService"
import { toast } from "sonner"
import type { ApplicationSubmissionResponseDTO, StepRegistration, SubmissionStatusDTO } from "@/types";
import { AxiosError } from "axios"
import { RegistrationCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";

type ApiErrorResponse = { message?: string }

export function useRegistrationProgress() {
  return useQuery({
    queryKey: RegistrationCacheKeys.Progress,
    queryFn: registrationService.getProgress,
  })
}

export function useUserRegistrationProgress(userId: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.UserProgress(userId),
    queryFn: () => registrationService.getUserProgress(userId),
    enabled: !!userId,
  })
}

export function useRegistrationStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.Step(stepNumber),
    queryFn: () => registrationService.getStep(stepNumber),
  })
}


export const useGetStep = useRegistrationStep;


export function useCanModifyStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.CanModify(stepNumber),
    queryFn: () => registrationService.canModifyStep(stepNumber),
  })
}


export function useStepById(stepId: number) {
  return useQuery<StepRegistration>({
    queryKey: RegistrationCacheKeys.StepById(stepId),
    queryFn: () => registrationService.getStepById(stepId),
    enabled: !!stepId,
  });
}

export function useStepsByIds(stepIds: number[] | undefined) {
  return useQuery<StepRegistration[]>({
    queryKey: RegistrationCacheKeys.StepsByIds(stepIds ?? []),
    queryFn: async () => {
      if (!stepIds || stepIds.length === 0) return [];
      const results = await Promise.allSettled(stepIds.map((id) => registrationService.getStepById(id)));
      
      const successfulSteps = results
        .filter((result): result is PromiseFulfilledResult<StepRegistration> => result.status === 'fulfilled')
        .map(result => result.value);

      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`Failed to fetch step with ID ${stepIds[index]}:`, result.reason);
        }
      });

      return successfulSteps;
    },
  });
}

export function useValidateStep(stepIds: number[] = []) {
  return useMutation({
    mutationFn: ({ stepId, status, comment }: { stepId: number; status: string; comment?: string }) =>
      registrationService.validateStep(stepId, status, comment),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.StepById(data.id) });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.StepsByIds(stepIds) });
      // Also refresh overall progress so step status (including step 4) is reflected
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
    },
  });
}

export function useAllValidatedSteps() {
  return useQuery<StepRegistration[]>({
    queryKey: RegistrationCacheKeys.AllValidated,
    queryFn: registrationService.getAllValidatedSteps,
  })
}


export function useSaveStep1() {
  return useMutation({
    mutationFn: registrationService.saveStep1,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
    onError: (_error: AxiosError) => {
      // Let caller handle error to avoid duplicate toasts
    },
  })
}

export function useSaveStep2() {
  return useMutation({
    mutationFn: registrationService.saveStep2,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
    onError: (_error: AxiosError) => {
      // Let caller handle error to avoid duplicate toasts
    },
  })
}

export function useSaveStep3() {
  return useMutation({
    mutationFn: registrationService.saveStep3,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
    onError: (_error: AxiosError) => {
      // Let caller handle error to avoid duplicate toasts
    },
  })
}

export function useCompleteStep4() {
  return useMutation({
    mutationFn: registrationService.completeStep4,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
    onError: (_error: AxiosError) => {
      // Let caller handle error to avoid duplicate toasts
    },
  })
}


export function useUpdateStep(stepNumber: number) {
  return useMutation({
    mutationFn: (data: unknown) => registrationService.updateStep(stepNumber, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
    },
    onError: (_error: AxiosError) => {
      // Let caller handle error to avoid duplicate toasts
    },
  });
}

export function useSubmissionStatus() {
  return useQuery<SubmissionStatusDTO>({
    queryKey: RegistrationCacheKeys.SubmissionStatus,
    queryFn: registrationService.getSubmissionStatus,
  });
}

export function useSubmitSteps() {
  return useMutation<ApplicationSubmissionResponseDTO, AxiosError, void>({
    mutationFn: registrationService.submitSteps,
    onSuccess: (response) => {

      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success(response.message || "Etapes soumises avec succès !");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la soumission";
      toast.error(message);
    },
  });
}


