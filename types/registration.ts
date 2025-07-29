// Types pour les étapes d'inscription
export type Step1Data = {
  lastName: string;
  firstNames: string[];
  gender: "M" | "F" | "Non-binary";
  birthDate: string; // format ISO string
  nationality:  "Cameroun" | "Tchad" | "Centre-Afrique" | "Guinée" | "Gabon" | "RDC" | 
  "Libéria" | "Sao-tomé" | "Nigéria" | "Gunée-Equatoriale" | "Congo" | "Maroc" | 
  "Algérie" | "Tunisie" | "Sénégal" | "Côte d'Ivoire" | "Comore" | "Autre";
  idType: "CNI" | "PASSPORT" | "BIRTH_CERTIFICATE";
};

export type Step2Data = {
  phone: string;
  email: string;
  address: string;
  country:  "Cameroun" | "Tchad" | "Centre-Afrique" | "Guinée" | "Gabon" | "RDC" | 
  "Libéria" | "Sao-tomé" | "Nigéria" | "Gunée-Equatoriale" | "Congo" | "Maroc" | 
  "Algérie" | "Tunisie" | "Sénégal" | "Côte d'Ivoire" | "Comore" | "Autre";
  city: string;
  district: string;
};

export type Step3Data = {
  previousSchool: string;
  educationLevel: "Baccalauréat" | "BTS/DUT" | "Licence" | "Master" | "Doctorat" | "Autre";
  graduationYear: string;
  honors: "Très bien" | "Bien" | "Assez bien" | "Passable" | "Sans mention" | "Autre";
  diplomaCountry: "Cameroun" | "Tchad" | "Centre-Afrique" | "Guinée" | "Gabon" | "RDC" | 
    "Libéria" | "Sao-tomé" | "Nigéria" | "Gunée-Equatoriale" | "Congo" | "Maroc" | 
    "Algérie" | "Tunisie" | "Sénégal" | "Côte d'Ivoire" | "Comore" | "Autre";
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

export type IdTypeEnum = "CNI" | "PASSPORT" | "BIRTH_CERTIFICATE";

// Formulaire global d'inscription (RegistrationFormDTO)
export interface RegistrationFormData {
  personalInfo: Step1Data
  education: Step3Data
}

// Modèle StepRegistration correspondant au backend
export interface StepRegistration {
  id: number
  stepNumber: number
  status: StepStatus
  lastModifiedDate: string // ISO string
  version: number
  dataObject: Record<string, unknown> // Peut contenir Step1Data, Step2Data, etc.
  applicationId: number
}

// Interface pour les données parsées
export interface ParsedStepRegistration {
  id: number
  stepNumber: number
  data: RegistrationFormData | Step1Data | Step2Data | Step3Data
  status: StepStatus
  lastModifiedDate: string
  version: number
  applicationId: number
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