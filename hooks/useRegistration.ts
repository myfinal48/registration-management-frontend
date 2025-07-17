import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { registrationService } from "@/services/registrationService"
import { toast } from "sonner"
import { StepStatus } from "@/types/registration"
import { AxiosError } from "axios"
import type { SubmissionStatusDTO, ApplicationSubmissionResponseDTO } from "@/types/registration";
import { apiClient } from "@/lib/axios";
import { useState } from "react";

type ApiErrorResponse = { message?: string }

// Hook pour récupérer le progrès (liste de statuts)
export function useRegistrationProgress() {
  return useQuery({
    queryKey: ["registration", "progress"],
    queryFn: registrationService.getProgress,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Hook pour récupérer une étape spécifique
export function useRegistrationStep(stepNumber: number) {
  return useQuery({
    queryKey: ["registration", "step", stepNumber],
    queryFn: () => registrationService.getStep(stepNumber),
    staleTime: 1000 * 60 * 5,
  })
}

// Hook pour vérifier si on peut modifier une étape
export function useCanModifyStep(stepNumber: number) {
  return useQuery({
    queryKey: ["registration", "can-modify", stepNumber],
    queryFn: () => registrationService.canModifyStep(stepNumber),
    staleTime: 1000 * 60 * 5,
  })
}

// Hook pour vérifier si toutes les étapes sont validées
export function useAllStepsValidated() {
  return useQuery({
    queryKey: ["registration", "all-validated"],
    queryFn: registrationService.checkAllStepsValidated,
    staleTime: 1000 * 60 * 5,
  })
}

// Hooks pour sauvegarder les étapes
export function useSaveStep1() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.saveStep1,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.saveStep2,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.saveStep3,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.saveStep4,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.saveStep5,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.updateStep1,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.updateStep2,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.updateStep3,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.updateStep4,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registrationService.updateStep5,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["registration"] })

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
    queryKey: ["registration", "submission-status"],
    queryFn: async () => {
      const res = await apiClient.get("/steps/submission-status");
      return res.data;
    },
    staleTime: 1000 * 60,
  });
}

export function useSubmitApplication() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApplicationSubmissionResponseDTO | null>(null);
  const queryClient = useQueryClient();

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await registrationService.submitApplication();
      setResult(res as ApplicationSubmissionResponseDTO);
      // Invalider les queries pour rafraîchir le progrès
      await queryClient.invalidateQueries({ queryKey: ["registration"] });
      return res as ApplicationSubmissionResponseDTO;
    } catch (err: unknown) {
      if (
        err &&
        typeof err === "object" &&
        "response" in err &&
        (err as { response?: unknown }).response &&
        typeof (err as { response: { data?: unknown } }).response.data === "object" &&
        "message" in ((err as { response: { data: { message?: string } } }).response.data as object)
      ) {
        const msg = ((err as { response: { data: { message?: string } } }).response.data as { message?: string }).message;
        setError(typeof msg === 'string' ? msg : "Erreur lors de la soumission");
      } else {
        setError("Erreur lors de la soumission");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading, error, result };
}
