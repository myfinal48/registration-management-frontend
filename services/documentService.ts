import { apiClient } from "@/lib/axios";
import type { UploadedDocument, DocumentType } from "@/types";

const BASE_URL = "/documents";

export const documentService = {
  async getDocumentsByApplication(applicationId: number): Promise<UploadedDocument[]> {
    const { data } = await apiClient.get<UploadedDocument[]>(`${BASE_URL}/application/${applicationId}`);
    return data;
  },

  async uploadDocument(file: File, type: DocumentType): Promise<UploadedDocument> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    const { data } = await apiClient.post<UploadedDocument>(`${BASE_URL}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async deleteDocument(id: number): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async downloadDocument(id: number): Promise<Blob> {
    const { data } = await apiClient.get(`${BASE_URL}/${id}/download`, { responseType: "blob" });
    return data;
  },

  // (optionnel) Télécharger tous les documents d'une candidature en zip si le backend le permet
  async downloadAllDocumentsZipByApplication(applicationId: number): Promise<Blob> {
    const { data } = await apiClient.get(`${BASE_URL}/application/${applicationId}/zip`, { responseType: "blob" });
    return data;
  },

  async validateDocument(id: number, status: "PENDING" | "VALIDATED" | "REJECTED", comment?: string): Promise<UploadedDocument> {
    const params: Record<string, string> = { status };
    if (comment) params.comment = comment;
    const { data } = await apiClient.patch<UploadedDocument>(`${BASE_URL}/${id}/valider`, null, { params });
    return data;
  },
};

export async function uploadDocument(type: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post(`${BASE_URL}/upload?type=${type}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
} 