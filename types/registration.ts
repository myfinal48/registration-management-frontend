export type Step1Data = {
  lastName: string;
  firstNames: string[];
  gender: "M" | "F" | "Non-binary";
  birthDate: string;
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
  honors: "Excellent"|"Très bien" | "Bien" | "Assez bien" | "Passable" | "Sans mention" | "Autre";
  diplomaCountry: "Cameroun" | "Tchad" | "Centre-Afrique" | "Guinée" | "Gabon" | "RDC" | 
    "Libéria" | "Sao-tomé" | "Nigéria" | "Gunée-Equatoriale" | "Congo" | "Maroc" | 
    "Algérie" | "Tunisie" | "Sénégal" | "Côte d'Ivoire" | "Comore" | "Autre";
};


export interface Step4Data {
  selectedMajors: number[]
  motivation: string
  careerGoals: string
}

export interface Step5Data {
  documentsValidated: boolean
  paymentCompleted: boolean
  termsAccepted: boolean
  conditionsAccepted: boolean
}

export enum StepStatus {
  NOT_STARTED = "NOT_STARTED",
  IN_PROGRESS = "IN_PROGRESS",
  VALIDATED = "VALIDATED",
  REJECTED = "REJECTED",
}

export type IdTypeEnum = "CNI" | "PASSPORT" | "BIRTH_CERTIFICATE";

export interface RegistrationFormData {
  personalInfo: Step1Data
  education: Step3Data
}
export interface StepRegistration {
  id: number
  stepNumber: number
  status: StepStatus
  lastModifiedDate: string 
  version: number
  dataObject: Record<string, unknown> 
  applicationId: number
  validationComment?: string
  validatedAt?: string
  validatedBy?: number
}

export interface ParsedStepRegistration {
  id: number
  stepNumber: number
  data: RegistrationFormData | Step1Data | Step2Data | Step3Data
  status: StepStatus
  lastModifiedDate: string
  version: number
  applicationId: number
}

export type RegistrationProgress = StepStatus[]

export type RegistrationData = Step1Data | Step2Data | Step3Data
export type RegistrationStep = {
  stepNumber: number
  data: RegistrationData
  status: StepStatus
  lastModifiedDate: string
}