import { useMutation } from "@tanstack/react-query"
import { CreateCandidateRequestData } from '../types/staff';
import { staffServices } from "@/services/staffServices";
import { queryClient } from "@/providers";
import { StaffCacheKeys } from "@/lib/const";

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