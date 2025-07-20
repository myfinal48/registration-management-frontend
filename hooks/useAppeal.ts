import { useQuery, useMutation } from "@tanstack/react-query";
import { appealService } from "@/services/appealService";
import type { Appeal, SubmitAppealRequestDTO, RespondToAppealRequestDTO } from "@/types";
import { queryClient } from "@/providers";
import { AppealCacheKeys } from "@/lib/const";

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
  return useMutation({
    mutationFn: (payload: SubmitAppealRequestDTO) => appealService.submitAppeal(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.Mine });
    },
  });
}

export function useRespondToAppeal() {
  return useMutation({
    mutationFn: ({ applicationId, payload }: { applicationId: number; payload: RespondToAppealRequestDTO }) =>
      appealService.respondToAppeal(applicationId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.All });
      queryClient.invalidateQueries({ queryKey: AppealCacheKeys.Mine });
    },
  });
} 