// Types pour les étapes d'inscription
export interface Step1Data {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  nationality: string
  gender: "MALE" | "FEMALE" | "OTHER"
  address: {
    street: string
    city: string
    postalCode: string
    country: string
  }
}

export interface Step2Data {
  educationLevel: string
  institution: string
  graduationYear: number
  fieldOfStudy: string
  gpa?: number
  hasWorkExperience: boolean
  workExperience?: {
    company: string
    position: string
    startDate: string
    endDate?: string
    description: string
  }[]
  languages: {
    language: string
    level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "NATIVE"
  }[]
}

export interface Step3Data {
  motivation: string
  goals: string
  availableStartDate: string
  preferredSchedule: "FULL_TIME" | "PART_TIME" | "EVENING" | "WEEKEND"
  hasSpecialNeeds: boolean
  specialNeeds?: string
  emergencyContact: {
    name: string
    relationship: string
    phone: string
    email: string
  }
  documents: {
    type: string
    fileName: string
    fileUrl: string
  }[]
}

// Énumérations correspondant au backend
export enum StepStatus {
  IN_PROGRESS = "IN_PROGRESS",
  VALIDATED = "VALIDATED",
  REJECTED = "REJECTED",
}

export enum ApplicationStatus {
  DRAFT = "DRAFT",
  SUBMITTED = "SUBMITTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

// Modèle StepRegistration correspondant au backend
export interface StepRegistration {
  id: string
  stepNumber: number
  data: string // JSON string dans le backend
  status: StepStatus
  lastModifiedDate: string
  application: {
    id: string
    userId: string
    applicationStatus: ApplicationStatus
  }
}

// Interface pour les données parsées
export interface ParsedStepRegistration {
  id: string
  stepNumber: number
  data: Step1Data | Step2Data | Step3Data
  status: StepStatus
  lastModifiedDate: string
  application: {
    id: string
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