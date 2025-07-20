import { useMutation, useQuery  } from "@tanstack/react-query"
import { registrationService } from "@/services/registrationService"
import { toast } from "sonner"
import { StepStatus } from "@/types"
import type { SubmissionStatusDTO } from "@/types";
import { AxiosError } from "axios"
import { RegistrationCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";

type ApiErrorResponse = { message?: string }

// Hook pour récupérer le progrès (liste de statuts)
export function useRegistrationProgress() {
  return useQuery({
    queryKey: RegistrationCacheKeys.Progress,
    queryFn: registrationService.getProgress,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Hook pour récupérer une étape spécifique (etape 1-3)
export function useRegistrationStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.Step(stepNumber),
    queryFn: () => registrationService.getStep(stepNumber),
    staleTime: 1000 * 60 * 5,
  })
}

// Alias pour useRegistrationStep pour compatibilité
export const useGetStep = useRegistrationStep;

// Hook pour vérifier si on peut modifier une étape
export function useCanModifyStep(stepNumber: number) {
  return useQuery({
    queryKey: RegistrationCacheKeys.CanModify(stepNumber),
    queryFn: () => registrationService.canModifyStep(stepNumber),
    staleTime: 1000 * 60 * 5,
  })
}

// Hook pour vérifier si toutes les étapes sont validées
export function useAllStepsValidated() {
  return useQuery({
    queryKey: RegistrationCacheKeys.AllValidated,
    queryFn: registrationService.checkAllStepsValidated,
    staleTime: 1000 * 60 * 5,
  })
}

// Hooks pour sauvegarder les étapes
export function useSaveStep1() {
  

  return useMutation({
    mutationFn: registrationService.saveStep1,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 1 sauvegardée avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 1 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde"
      toast.error(message)
    },
  })
}

export function useSaveStep2() {
  

  return useMutation({
    mutationFn: registrationService.saveStep2,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 2 sauvegardée avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 2 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde"
      toast.error(message)
    },
  })
}

export function useSaveStep3() {
  

  return useMutation({
    mutationFn: registrationService.saveStep3,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 3 sauvegardée avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 3 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde"
      toast.error(message)
    },
  })
}

export function useSaveStep4() {
  

  return useMutation({
    mutationFn: registrationService.saveStep4,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 4 sauvegardée avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 4 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde"
      toast.error(message)
    },
  })
}

export function useSaveStep5() {
  

  return useMutation({
    mutationFn: registrationService.saveStep5,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 5 sauvegardée avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 5 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la sauvegarde"
      toast.error(message)
    },
  })
}

// Hooks pour mettre à jour les étapes
export function useUpdateStep1() {
  

  return useMutation({
    mutationFn: registrationService.updateStep1,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 1 mise à jour avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 1 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour"

      // Gestion spécifique de l'erreur de modification non autorisée
      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep2() {
  

  return useMutation({
    mutationFn: registrationService.updateStep2,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 2 mise à jour avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 2 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour"

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep3() {
  

  return useMutation({
    mutationFn: registrationService.updateStep3,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 3 mise à jour avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 3 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour"

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep4() {
  

  return useMutation({
    mutationFn: registrationService.updateStep4,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 4 mise à jour avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 4 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour"

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
      } else {
        toast.error(message)
      }
    },
  })
}

export function useUpdateStep5() {
  
  return useMutation({
    mutationFn: registrationService.updateStep5,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base })

      if (data.status === StepStatus.IN_PROGRESS) {
        toast.success("Étape 5 mise à jour avec succès")
      } else if (data.status === StepStatus.VALIDATED) {
        toast.success("Étape 5 validée avec succès")
      }
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la mise à jour"

      if (error.response?.status === 403) {
        toast.error("Cette étape ne peut plus être modifiée car elle est déjà validée ou l'application est soumise")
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

export function useSubmitsteps() {
  ;

  return useMutation<unknown, AxiosError, void>({
    mutationFn: async () => {
      const res = await registrationService.submitSteps();
      return res;
    },
    onSuccess: () => {
      // Invalider les queries pour rafraîchir le progrès
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.Base });
      toast.success("Etapes soumises avec succès !");
    },
    onError: (error: AxiosError) => {
      const message = (error.response?.data as ApiErrorResponse)?.message ?? "Erreur lors de la soumission";
      toast.error(message);
    },
  });
}
