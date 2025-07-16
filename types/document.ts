// Types pour la gestion des documents

export type DocumentType =
  | "CNI_RECTO"
  | "CNI_VERSO"
  | "PHOTO_IDENTITE"
  | "DIPLOME_BAC"
  | "DIPLOME_SUP"
  | "ACTE_NAISSANCE";

export enum DocumentStatus {
  PENDING = "PENDING",
  VALIDATED = "VALIDATED",
  REJECTED = "REJECTED",
}

export type UploadedDocument = {
  id: number;
  type: DocumentType;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
  status: DocumentStatus;
  validatedAt?: string;
  validationComment?: string;
}; 