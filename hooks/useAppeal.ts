import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appealService } from "@/services/appealService";
import type { SubmitAppealRequestDTO, RespondToAppealRequestDTO } from "@/types/appeal";

export function useSubmitAppeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SubmitAppealRequestDTO) => appealService.submitAppeal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration"] });
      queryClient.invalidateQueries({ queryKey: ["appeals"] });
    },
  });
}

export function useRespondToAppeal(applicationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RespondToAppealRequestDTO) => appealService.respondToAppeal(applicationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration"] });
      queryClient.invalidateQueries({ queryKey: ["appeals"] });
    },
  });
} 