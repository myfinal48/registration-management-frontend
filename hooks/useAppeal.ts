import { useQuery, useMutation } from "@tanstack/react-query";
import { appealService } from "@/services/appealService";
import type { Appeal, ApiResponse, SubmitAppealRequestDTO, RespondToAppealRequestDTO } from "@/types";
import { queryClient } from "@/providers";
import { AppealCacheKeys } from "@/lib/const";
import { toast } from "sonner";
import { AxiosError } from "axios";

interface ApiError {
  message?: string;
  errors?: Record<string, string[]>;
}

type AppealError = AxiosError<ApiError>;

// Utilitaire pour l'invalidation du cache
const invalidateAppealCache = () => {
  queryClient.invalidateQueries({ queryKey: AppealCacheKeys.All });
  queryClient.invalidateQueries({ queryKey: AppealCacheKeys.Mine });
};

// Messages par défaut
const MESSAGES = {
  SUBMIT_SUCCESS: "Recours soumis avec succès",
  SUBMIT_ERROR: "Erreur lors de la soumission du recours",
  RESPOND_SUCCESS: "Réponse au recours envoyée avec succès",
  RESPOND_ERROR: "Erreur lors de la réponse au recours",
} as const;

export function useAppeals() {
  return useQuery<Appeal[]>({
    queryKey: AppealCacheKeys.All,
    queryFn: appealService.getAllAppeals,
  });
}

export function useAppealById(id: number) {
  return useQuery<Appeal>({
    queryKey: AppealCacheKeys.ById(id),
    queryFn: () => appealService.getAppealById(id),
    enabled: !!id,
  });
}

export function useMyAppeals() {
  return useQuery<Appeal[]>({
    queryKey: AppealCacheKeys.Mine,
    queryFn: appealService.getMyAppeals,
  });
}

export function useSubmitAppeal() {
  return useMutation<ApiResponse, AppealError, SubmitAppealRequestDTO>({
    mutationFn: (payload: SubmitAppealRequestDTO) => appealService.submitAppeal(payload),
    onSuccess: (response) => {
      invalidateAppealCache();
      toast.success(response.message || MESSAGES.SUBMIT_SUCCESS);
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || MESSAGES.SUBMIT_ERROR;
      toast.error(errorMessage);
    },
  });
}

export function useRespondToAppeal() {
  return useMutation<ApiResponse, AppealError, { applicationId: number; payload: RespondToAppealRequestDTO }>({
    mutationFn: ({ applicationId, payload }) =>
      appealService.respondToAppeal(applicationId, payload),
    onSuccess: (response) => {
      invalidateAppealCache();
      toast.success(response.message || MESSAGES.RESPOND_SUCCESS);
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message || MESSAGES.RESPOND_ERROR;
      toast.error(errorMessage);
    },
  });
}