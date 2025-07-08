export type DocumentType =
  | "CNI_RECTO"
  | "CNI_VERSO"
  | "PHOTO_IDENTITE"
  | "DIPLOME_BAC"
  | "DIPLOME_SUP"
  | "ACTE_NAISSANCE";

export type DocumentStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface UploadedDocument {
  id: number;
  type: DocumentType;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
  status: DocumentStatus;
  validatedAt?: string;
  validationComment?: string;
} 