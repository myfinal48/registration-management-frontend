import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from 'sonner';
import { MajorCacheKeys } from "@/lib/const";
import { MajorDTO, MajorStatusUpdateDTO } from "@/types";
import { majorService } from "@/services/majorService";

export const useMajors = () => {
  return useQuery({
    queryKey: MajorCacheKeys.All,
    queryFn: majorService.getAll,
  });
};

export const useActiveMajors = () => {
  return useQuery({
    queryKey: MajorCacheKeys.Active,
    queryFn: majorService.getActive,
  });
};

export const useMajor = (id: number) => {
  return useQuery({
    queryKey: MajorCacheKeys.ById(id),
    queryFn: () => majorService.getById(id),
    enabled: !!id,
  });
};

export const useCreateMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MajorDTO) => majorService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
      toast.success('Filière créée avec succès');
    },
    onError: (error) => {
      toast.error(`Erreur lors de la création de la filière: ${error.message}`);
    },
  });
};

export const useUpdateMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MajorDTO }) => majorService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.ById(id) });
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
      toast.success('Filière mise à jour avec succès');
    },
    onError: (error) => {
      toast.error(`Erreur lors de la mise à jour de la filière: ${error.message}`);
    },
  });
};

export const useUpdateMajorStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MajorStatusUpdateDTO }) => majorService.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.ById(id) });
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
      toast.success('Statut de la filière mis à jour avec succès');
    },
    onError: (error) => {
      toast.error(`Erreur lors de la mise à jour du statut: ${error.message}`);
    },
  });
};

export const useDeleteMajor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => majorService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MajorCacheKeys.Base });
      toast.success('Filière supprimée avec succès');
    },
    onError: (error) => {
      toast.error(`Erreur lors de la suppression de la filière: ${error.message}`);
    },
  });
};
