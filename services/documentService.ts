import { apiClient } from "@/lib/axios";
import type { UploadedDocument, DocumentType } from "@/types/document";

export const documentService = {
  async getUserDocuments(): Promise<UploadedDocument[]> {
    const { data } = await apiClient.get<UploadedDocument[]>("/documents/user");
    return data;
  },

  async uploadDocument(file: File, type: DocumentType): Promise<UploadedDocument> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    const { data } = await apiClient.post<UploadedDocument>("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async deleteDocument(id: number): Promise<void> {
    await apiClient.delete(`/documents/${id}`);
  },

  async downloadDocument(id: number): Promise<Blob> {
    const { data } = await apiClient.get(`/documents/${id}/download`, { responseType: "blob" });
    return data;
  },

  async downloadAllDocumentsZip(): Promise<Blob> {
    const { data } = await apiClient.get("/documents/user/zip", { responseType: "blob" });
    return data;
  },
};

export async function uploadDocument(type: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post(`/documents/upload?type=${type}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
} 