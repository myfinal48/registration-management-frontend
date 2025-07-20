// Types pour la gestion des documents

export enum DocumentType {
  CNI_RECTO = "CNI_RECTO",
  CNI_VERSO = "CNI_VERSO",
  ACTE_NAISSANCE = "ACTE_NAISSANCE",
  DIPLOME_BAC = "DIPLOME_BAC",
  DIPLOME_SUP = "DIPLOME_SUP",
  PHOTO_IDENTITE = "PHOTO_IDENTITE",
}

export enum DocumentStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  VALIDATED = "VALIDATED",
}

export type UploadedDocument = {
  id: number;
  type: DocumentType | string;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
  uploadedAt?: string;
  status: DocumentStatus | string;
  application?: unknown;
  label?: string;
  valid?: boolean;
  validatedAt?: string;
  validationComment?: string;
}; 