import { useQuery, useMutation } from "@tanstack/react-query";
import { documentService } from "@/services/documentService";
import type { UploadedDocumentDTO, DocumentType } from "@/types";
import { queryClient } from "@/providers";
import { DocumentCacheKeys, RegistrationCacheKeys } from "@/lib/const";
import { toast } from "sonner";

export function useApplicationDocuments(applicationId?: number | null) {
  return useQuery<UploadedDocumentDTO[]>({
    queryKey: DocumentCacheKeys.ByApplication(applicationId ?? 0),
    queryFn: () => {
      if (!applicationId) return Promise.resolve([]);
      return documentService.getDocumentsByApplication(applicationId);
    },
    enabled: !!applicationId,
  });
}

export function useUserDocuments() {
  return useQuery<UploadedDocumentDTO[]>({
    queryKey: DocumentCacheKeys.User,
    queryFn: documentService.getUserDocuments,
  });
}

export function useUploadDocument(applicationId?: number) {
  return useMutation({
    mutationFn: ({ file, type }: { file: File; type: DocumentType }) =>
      documentService.uploadDocument(file, type),
    onSuccess: () => {
      if (applicationId) {
        queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
        // Keep agent's application details in sync
        queryClient.invalidateQueries({ queryKey: ['applicationDetails', applicationId] });
      }
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.User });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Document téléversé avec succès.");
    },
    onError: () => {
      toast.error("Erreur lors du téléversement du document.");
    },
  });
}

export function useDeleteDocument(applicationId?: number) {
  return useMutation({
    mutationFn: (id: number) => documentService.deleteDocument(id),
    onSuccess: () => {
      if (applicationId) {
        queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
        // Keep agent's application details in sync
        queryClient.invalidateQueries({ queryKey: ['applicationDetails', applicationId] });
      }
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.User });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Document supprimé avec succès.");
    },
    onError: () => {
      toast.error("Erreur lors de la suppression du document.");
    },
  });
}

export function useValidateDocument(applicationId?: number) {
  return useMutation({
    mutationFn: ({ id, status, comment }: { id: number; status: "PENDING" | "VALIDATED" | "REJECTED"; comment?: string }) =>
      documentService.validateDocument(id, status, comment),
    onSuccess: () => {
      if (applicationId) {
        queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
        // Keep agent's application details (which includes documents) in sync
        queryClient.invalidateQueries({ queryKey: ['applicationDetails', applicationId] });
      }
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.User });
      queryClient.invalidateQueries({ queryKey: RegistrationCacheKeys.ProgressPercentage });
      toast.success("Statut du document mis à jour.");
    },
    onError: () => {
      toast.error("Erreur lors de la validation du document.");
    },
  });
}

export function useDownloadDocument() {
  return useMutation({
    mutationFn: ({ id, fileName }: { id: number; fileName: string }) =>
      documentService.downloadDocument(id).then((blob) => ({ blob, fileName })),
    onSuccess: ({ blob, fileName }) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Téléchargement de ${fileName} lancé.`);
    },
    onError: () => {
      toast.error("Erreur lors du téléchargement du document.");
    },
  });
}

export function useDownloadUserDocumentsZip() {
  return useMutation({
    mutationFn: () => documentService.downloadUserDocumentsZip(),
    onSuccess: () => {
      toast.success("Téléchargement de l'archive lancé.");
    },
    onError: () => {
      toast.error("Erreur lors du téléchargement de l'archive.");
    },
  });
}