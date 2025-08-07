import { apiClient } from "@/lib/axios";
import type { UploadedDocumentDTO, DocumentType } from "@/types";

const BASE_URL = "/documents";

export const documentService = {
  async getDocumentsByApplication(applicationId: number): Promise<UploadedDocumentDTO[]> {
    const { data } = await apiClient.get<UploadedDocumentDTO[]>(`${BASE_URL}/application/${applicationId}`);
    return data;
  },

  async uploadDocument(file: File, type: DocumentType): Promise<UploadedDocumentDTO> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post<UploadedDocumentDTO>(`${BASE_URL}/upload?type=${type}`, formData, {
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

  async getUserDocuments(): Promise<UploadedDocumentDTO[]> {
    const { data } = await apiClient.get<UploadedDocumentDTO[]>(`${BASE_URL}/user`);
    return data;
  },

  async downloadUserDocumentsZip(): Promise<Blob> {
    const { data } = await apiClient.get(`${BASE_URL}/user/zip`, { responseType: "blob" });
    return data;
  },

  async validateDocument(id: number, status: "PENDING" | "VALIDATED" | "REJECTED", comment?: string): Promise<UploadedDocumentDTO> {
    const params: Record<string, string> = { status };
    if (comment) params.comment = comment;
    const { data } = await apiClient.patch<UploadedDocumentDTO>(`${BASE_URL}/${id}/valider`, null, { params });
    return data;
  },
};