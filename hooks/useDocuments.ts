import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentService } from "@/services/documentService";
import type { UploadedDocument, DocumentType } from "@/types/document";

export function useUserDocuments() {
  return useQuery<UploadedDocument[]>({
    queryKey: ["user-documents"],
    queryFn: documentService.getUserDocuments,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, type }: { file: File; type: DocumentType }) =>
      documentService.uploadDocument(file, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-documents"] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => documentService.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-documents"] });
    },
  });
}

export function useDownloadDocument() {
  return useMutation({
    mutationFn: (id: number) => documentService.downloadDocument(id),
  });
}

export function useDownloadAllDocumentsZip() {
  return useMutation({
    mutationFn: () => documentService.downloadAllDocumentsZip(),
  });
} 