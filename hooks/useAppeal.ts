import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { appealService } from "@/services/appealService";
import type { AppealResponse, SubmitAppealRequest } from "@/types/appeal";

export function useAppeals() {
  return useQuery<AppealResponse[]>({
    queryKey: ["appeals-mine"],
    queryFn: appealService.getMyAppeals,
  });
}

export function useSubmitAppeal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitAppealRequest) => appealService.submitAppeal(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appeals-mine"] });
    },
  });
} 