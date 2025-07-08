import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationService } from "@/services/applicationService";

export function useSubmitApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: applicationService.submitApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registration"] });
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
} 