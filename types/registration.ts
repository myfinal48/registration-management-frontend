// Types pour les étapes d'inscription
export type Step1Data = {
  lastName: string;
  firstNames: string[];
  gender: "M" | "F" | "Non-binary";
  birthDate: string; // format ISO string
  nationality: string;
  idType: "CNI" | "PASSPORT" | "ACTE_NAISSANCE";
};

export type Step2Data = {
  phone: string;
  email: string;
  address: string;
  country: string;
  city: string;
  district: string;
};

export type Step3Data = {
  previousSchool: string;
  educationLevel: string;
  graduationYear: string;
  honors: string;
  diplomaCountry: string;
};

export interface Step4Data {
  selectedMajors: number[] // IDs des filières choisies
  motivation: string
  careerGoals: string
}

export interface Step5Data {
  documentsValidated: boolean
  paymentCompleted: boolean
  termsAccepted: boolean
  conditionsAccepted: boolean
}

// Énumérations correspondant au backend
export enum StepStatus {
  NOT_STARTED = "NOT_STARTED",
  IN_PROGRESS = "IN_PROGRESS",
  VALIDATED = "VALIDATED",
  REJECTED = "REJECTED",
}

export enum ApplicationStatus {
  IN_PROGRESS = "IN_PROGRESS",
  SUBMITTED = "SUBMITTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  UNDER_REVIEW = "UNDER_REVIEW",
  PENDING_PAYMENT = "PENDING_PAYMENT",
  PAID = "PAID",
  ACCEPTED = "ACCEPTED",
}

export enum DocumentStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export enum DocumentType {
  CNI_RECTO = "CNI_RECTO",
  CNI_VERSO = "CNI_VERSO",
  ACTE_NAISSANCE = "ACTE_NAISSANCE",
  DIPLOME_BAC = "DIPLOME_BAC",
  DIPLOME_SUP = "DIPLOME_SUP",
  PHOTO_IDENTITE = "PHOTO_IDENTITE",
}

export type IdTypeEnum = "CNI" | "PASSPORT" | "ACTE_NAISSANCE";

export interface AppealResponse {
  id: number
  reason: string
  appealDate: string // ISO string
  response: string
  responseDate: string // ISO string
  resolved: boolean
  approved: boolean
}

// Formulaire global d'inscription (RegistrationFormDTO)
export interface RegistrationFormData {
  personalInfo: Step1Data
  education: Step3Data
}

// Modèle StepRegistration correspondant au backend
export interface StepRegistration {
  id: number
  stepNumber: number
  data: string // JSON string dans le backend
  status: StepStatus
  lastModifiedDate: string // ISO string
  application: {
    id: number
    userId: string
    applicationStatus: ApplicationStatus
  }
}

// Interface pour les données parsées
export interface ParsedStepRegistration {
  id: number
  stepNumber: number
  data: RegistrationFormData | Step1Data | Step2Data | Step3Data
  status: StepStatus
  lastModifiedDate: string
  application: {
    id: number
    userId: string
    applicationStatus: ApplicationStatus
  }
}

// Le progrès est maintenant une liste de statuts
export type RegistrationProgress = StepStatus[]

export type RegistrationData = Step1Data | Step2Data | Step3Data
export type RegistrationStep = {
  stepNumber: number
  data: RegistrationData
  status: StepStatus
  lastModifiedDate: string
}

// Type pour une filière (major)
export interface Major {
  id: number;
  name: string;
  description: string;
  code: string;
}

// Type pour un vœu (choix de filière)
export interface SelectedMajor {
  majorId: number;
  order: number;
}

// Type pour une candidature (application)
export interface Application {
  id: number;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    // autres champs si besoin
  };
  applicationStatus: ApplicationStatus;
  submissionDate: string;
  // autres champs si besoin
}

// Statut de soumission pour feedback dynamique
export interface SubmissionStatusDTO {
  allStepsValidated: boolean;
  allDocsApproved: boolean;
  allStepsCompleted: boolean;
  allDocsUploaded: boolean;
  majorSelected: boolean;
  readyForSubmission: boolean;
  message: string;
}

// Réponse de soumission de candidature
export interface ApplicationSubmissionResponseDTO {
  readyForSubmission: boolean;
  stepIds?: number[];
  documentIds?: number[];
  majorIds?: number[];
  missing?: string[];
  message?: string;
}