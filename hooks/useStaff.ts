import { useMutation, useQuery } from "@tanstack/react-query"
import { CreateCandidateRequestData } from '../types/staff';
import { staffServices } from "@/services/staffServices";
import { queryClient } from "@/providers";
import { UserCacheKeys } from "@/lib/cache-keys";
import type { User } from "@/types";

export const useStaff = () => {
  const createCandidate = useMutation({
    mutationFn: ({ data }: { data: CreateCandidateRequestData }) =>
      staffServices.createCandidate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: UserCacheKeys.All
      })
    }
  })

  return {
    createCandidate
  }
}

export const useAgents = () => {
  return useQuery<User[]>({
    queryKey: UserCacheKeys.StaffByRole('AGENT'),
    queryFn: () => staffServices.getStaffByRole('AGENT'),
  })
}

export const useAllStaff = () => {
  return useQuery<User[]>({
    queryKey: UserCacheKeys.AllStaff,
    queryFn: () => staffServices.getAllStaff(),
  })
}