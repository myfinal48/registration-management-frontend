import { useQuery, useMutation } from "@tanstack/react-query";
import { appealService } from "@/services/appealService";
import type { Appeal, ApiResponse, SubmitAppealRequestDTO, RespondToAppealRequestDTO } from "@/types";
import { queryClient } from "@/providers";
import { AppealCacheKeys } from "@/lib/const";
import { toast } from "sonner";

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
  return useMutation<ApiResponse, unknown, SubmitAppealRequestDTO>({
    mutationFn: (payload: SubmitAppealRequestDTO) => appealService.submitAppeal(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.Mine });
      toast.success(response.message || "Recours soumis avec succès");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la soumission du recours");
    },
  });
}

export function useRespondToAppeal() {
  return useMutation<ApiResponse, unknown, { applicationId: number; payload: RespondToAppealRequestDTO }>({
    mutationFn: ({ applicationId, payload }) =>
      appealService.respondToAppeal(applicationId, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.Mine });
      toast.success(response.message || "Réponse au recours envoyée avec succès");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Erreur lors de la réponse au recours");
    },
  });
}