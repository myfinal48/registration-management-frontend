import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MajorCacheKeys } from "@/lib/const";
import { MajorDTO, MajorStatusUpdateDTO } from "@/types";
import { majorService } from "@/services/majorService";

// Hook to fetch all majors
export const useMajors = () => {
  return useQuery({
    queryKey: MajorCacheKeys.All,
    queryFn: majorService.getAll,
  });
};

// Hook to fetch all active majors
export const useActiveMajors = () => {
  return useQuery({
    queryKey: MajorCacheKeys.Active,
    queryFn: majorService.getActive,
  });
};

// Hook to fetch a single major by ID
export const useMajor = (id: number) => {
  return useQuery({
    queryKey: MajorCacheKeys.ById(id),
    queryFn: () => majorService.getById(id),
    enabled: !!id, // Only run query if id is available
  });
};

// Hook to create a major
export const useCreateMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MajorDTO) => majorService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
    },
  });
};

// Hook to update a major
export const useUpdateMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MajorDTO }) => majorService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.ById(id) });
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
    },
  });
};

// Hook to update a major's status
export const useUpdateMajorStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MajorStatusUpdateDTO }) => majorService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.ById(id) });
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
    },
  });
};

// Hook to delete a major
export const useDeleteMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => majorService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
    },
  });
};
