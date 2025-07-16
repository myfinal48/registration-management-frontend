import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationService } from "@/services/applicationService";
import type { CandidateApplication, CreateApplicationRequest } from "@/types/application";

export function useMyApplications() {
  return useQuery<CandidateApplication[]>({
    queryKey: ["my-applications"],
    queryFn: applicationService.getMyApplications,
  });
}

export function useMyApplicationById(id: number) {
  return useQuery<CandidateApplication>({
    queryKey: ["my-application", id],
    queryFn: () => applicationService.getMyApplicationById(id),
    enabled: !!id,
  });
}

export function useCreateAndSubmitApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateApplicationRequest) => applicationService.createAndSubmitApplication(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
    },
  });
}

export function useActiveSession() {
  return useQuery({
    queryKey: ["active-session"],
    queryFn: applicationService.getActiveSession,
  });
} 