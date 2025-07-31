import { useMutation, useQuery } from "@tanstack/react-query"
import { CreateCandidateRequestData } from '../types/staff';
import { staffServices } from "@/services/staffServices";
import { queryClient } from "@/providers";
import { StaffCacheKeys } from "@/lib/const";
import type { User } from "@/types";

export const useStaff = () => {
  const createCandidate = useMutation({
    mutationFn: ({ data }: { data: CreateCandidateRequestData }) =>
      staffServices.createCandidate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [StaffCacheKeys.Staffs]
      })
    }
  })

  return {
    createCandidate
  }
}

export const useAgents = () => {
  return useQuery<User[]>({
    queryKey: ['staff', 'AGENT'],
    queryFn: () => staffServices.getStaffByRole('AGENT'),
  })
}

export const useAllStaff = () => {
  return useQuery<User[]>({
    queryKey: ['staff', 'all'],
    queryFn: () => staffServices.getAllStaff(),
  })
}