import { useMutation, useQuery } from '@tanstack/react-query';
import { sessionServices } from "@/services/sessionServices";
import { queryClient } from '@/providers';
import { toast } from 'sonner';
import { Session, CreateSessionRequest, UpdateSessionRequest, ApiError } from '@/types';
import { SessionsCacheKeys } from "@/lib/const";

export const useSession = ({ sessionId }: { sessionId?: Session['id'] }) => {
  const createSession = useMutation({
    mutationFn: ({ data }: { data: CreateSessionRequest }) =>
      sessionServices.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SessionsCacheKeys.Sessions]
      });
      toast.success("Session créée avec succès");
    },
    onError: (error: ApiError) => {
      toast.error("Erreur", {
        description: error.response?.data?.message ?? "Impossible de créer la session",
      });
    }
  });

  const updateSession = useMutation({
    mutationFn: ({ id, data }: { id: Session['id'], data: UpdateSessionRequest }) =>
      sessionServices.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SessionsCacheKeys.Sessions]
      });
      toast.success("Session mise à jour avec succès");
    },
    onError: (error: ApiError) => {
      toast.error("Erreur", {
        description: error.response?.data?.message ?? "Impossible de mettre à jour la session",
      });
    }
  });

  const getSession = useQuery({
    queryKey: [SessionsCacheKeys.Session, sessionId],
    queryFn: () => sessionServices.getById(sessionId as Session['id']),
    enabled: !!sessionId
  });

  const deleteSession = useMutation({
    mutationFn: (id: Session['id']) => sessionServices.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [SessionsCacheKeys.Sessions]
      });
      toast.success("Session supprimée avec succès");
    },
  });

  return {
    createSession,
    updateSession,
    getSession,
    deleteSession
  };
};

export const useSessions = () => {
  const getSessions = useQuery({
    queryKey: [SessionsCacheKeys.Sessions],
    queryFn: () => sessionServices.getAll()
  });

  const getActiveSessions = useQuery({
    queryKey: [SessionsCacheKeys.ActiveSessions],
    queryFn: () => sessionServices.getAllActive()
  });

  return {
    getSessions,
    getActiveSessions
  };
};

export const useSessionsByYear = (year: string) => {
  return useQuery({
    queryKey: SessionsCacheKeys.SessionsByYear(year),
    queryFn: () => sessionServices.getByYear(year),
    enabled: !!year
  });
}; 