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
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 404) {
          return false;
        }
      }
      return failureCount < 3;
    },
  })
}

export function useUserRegistrationProgress(userId: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.UserProgress(userId),
    queryFn: () => registrationService.getUserProgress(userId),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5
  })
}

export function useRegistrationStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.Step(stepNumber),
    queryFn: () => registrationService.getStep(stepNumber),
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => {
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 404) {
          return false;
        }
      }
      return failureCount < 3;
    },
  })
}


export const useGetStep = useRegistrationStep;


export function useCanModifyStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.CanModify(stepNumber),
    queryFn: () => registrationService.canModifyStep(stepNumber),
    staleTime: 1000 * 60 * 5,
  })
}


export function useStepById(stepId: number) {
  return useQuery<StepRegistration>({
    queryKey: RegistrationCacheKeys.StepById(stepId),
    queryFn: () => registrationService.getStepById(stepId),
    enabled: !!stepId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useStepsByIds(stepIds: number[] | undefined) {
  return useQuery<StepRegistration[]>({
    queryKey: RegistrationCacheKeys.StepsByIds(stepIds ?? []),
    queryFn: async () => {
      if (!stepIds || stepIds.length === 0) return [];
      const steps = await Promise.all(stepIds.map((id) => registrationService.getStepById(id)));
      return steps;
    },
    enabled: !!stepIds && stepIds.length > 0,
    staleTime: 1000 * 60 * 5,
  });
}

export function useValidateStep(stepIds: number[] = []) {
  return useMutation({
    mutationFn: ({ stepId, status, comment }: { stepId: number; status: string; comment?: string }) =>
      registrationService.validateStep(stepId, status, comment),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.StepById(data.id) });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.StepsByIds(stepIds) });
    },
  });
}

export function useAllValidatedSteps() {
  return useQuery<StepRegistration[]>({
    queryKey: RegistrationCacheKeys.AllValidated,
    queryFn: registrationService.getAllValidatedSteps,
    staleTime: 1000 * 60 * 5,
  })
}


export function useSaveStep1() {
  return useMutation({
    mutationFn: registrationService.saveStep1,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Étape 1 enregistrée avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde";
      toast.error(message);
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
      toast.success("Étape 2 enregistrée avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde";
      toast.error(message);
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
      toast.success("Étape 3 enregistrée avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde";
      toast.error(message);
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
      toast.success("Étape 4 complétée avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la complétion de l'étape 4";
      toast.error(message);
    },
  })
}


export function useUpdateStep1() {
  return useMutation({
    mutationFn: registrationService.updateStep1,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Étape 1 mise à jour avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour";


      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else if (error.response?.status === 409) {
        toast.error("Étape déjà validée et ne peut pas être modifiée")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep2() {
  return useMutation({
    mutationFn: registrationService.updateStep2,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Étape 2 mise à jour avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour";

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else if (error.response?.status === 409) {
        toast.error("Étape déjà validée et ne peut pas être modifiée")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep3() {
  return useMutation({
    mutationFn: registrationService.updateStep3,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Progress });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Étape 3 mise à jour avec succès");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour";

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else if (error.response?.status === 409) {
        toast.error("Étape déjà validée et ne peut pas être modifiée")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useSubmissionStatus() {
  return useQuery<SubmissionStatusDTO>({
    queryKey: RegistrationCacheKeys.SubmissionStatus,
    queryFn: registrationService.getSubmissionStatus,
    staleTime: 1000 * 60,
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


