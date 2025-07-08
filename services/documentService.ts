import { apiClient } from "@/lib/axios";
import type { UploadedDocument, DocumentType } from "@/types/document";

export const documentService = {
  async upload(file: File, type: DocumentType): Promise<UploadedDocument> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    const response = await apiClient.post("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async getUserDocuments(): Promise<UploadedDocument[]> {
    const response = await apiClient.get("/documents/user");
    return response.data;
  },

  async deleteDocument(id: number): Promise<void> {
    await apiClient.delete(`/documents/${id}`);
  },

  async downloadDocument(id: number): Promise<Blob> {
    const response = await apiClient.get(`/documents/${id}/download`, { responseType: "blob" });
    return response.data;
  },
}; 