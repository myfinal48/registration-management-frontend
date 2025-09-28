
import { User } from "./user";

export enum ApplicationStatus {
  IN_PROGRESS = "IN_PROGRESS",
  SUBMITTED = "SUBMITTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  PENDING_PAYMENT = "PENDING_PAYMENT",
  PAID = "PAID",
}

export type Step1DTO = {
  lastName: string;
  firstNames: string[];
  gender: string;
  birthDate: string;
  nationality: string;
  idType: string;
};

export type Step2DTO = {
  phone: string;
  email: string;
  address: string;
  country: string;
  city: string;
  district: string;
};

export type Step3DTO = {
  previousSchool: string;
  educationLevel: string;
  graduationYear: string;
  honors: string;
  diplomaCountry: string;
};

export type StepData = Step1DTO | Step2DTO | Step3DTO;

export type StepRegistrationDTO = {
  id: number;
  stepNumber: number;
  status: string;
  lastModifiedDate: string;
  version: number;
    dataObject: Partial<StepData>;
  applicationId: number;
};

export type StepInfoDTO = {
  id: number;
  name: string;
};

export type DocumentInfoDTO = {
  id: number;
  name: string;
  type: string;
};

export type MajorInfoDTO = {
  id: number;
  name: string;
};

export type ApplicationSubmissionResponseDTO = {
  readyForSubmission: boolean;
  steps: StepInfoDTO[];
  documents: DocumentInfoDTO[];
  majors: MajorInfoDTO[];
  missing: string[][];
  message: string;
};




export type MajorDTO = {
  id: number;
  name: string;
  code: string;
  description: string;
  active: boolean;
};

export type SubmissionStatusDTO = {
  allStepsValidated: boolean;
  allDocsApproved: boolean;
  allStepsCompleted: boolean;
  allDocsUploaded: boolean;
  majorSelected: boolean;
  readyForSubmission: boolean;
  message: string;
};



export type CreateApplicationRequestDTO = {
  sessionId: number;
  userId: number;
};

export type MajorStatusUpdateDTO = {
  isActive: boolean;
};

export interface Session {
  id: number
  name: string
  startDate: string
  endDate: string
  active: boolean
}

export interface Major {
  id: number
  name: string
  code: string
  description: string
  active: boolean
}

export interface StepStatusDTO {
  id: number;
  stepNumber: number;
  status: "VALIDATED" | "IN_PROGRESS" | "NOT_STARTED";
  lastModifiedDate: string;
}

export interface Application {
  id: number
  userId: number
  assignedAgentId?: number | null
  sessionId: number
  applicationStatus: ApplicationStatus
  submissionDate?: string | null
  primaryMajorId?: number | null
  secondaryMajorId?: number | null;
  steps: StepStatusDTO[];
  appealIds: number[];
  user?: User;
  assignedAgent?: User;
  session?: Session;
  primaryMajor?: Major;
  secondaryMajor?: Major;
}

export interface ApiError {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  errorCode: string
  validationErrors?: Record<string, string> | null
}

export interface StepProgress {
  step: string;
  completed: boolean;
  isCurrent: boolean;
}

export interface ApplicationValidationDTO {
  id: number;
  status: ApplicationStatus.APPROVED | ApplicationStatus.REJECTED;
  comment?: string;
}

export interface DocumentDTO {
  id: number;
  fileName: string;
  documentType: string;
  status: string;
  uploadDate: string;
  applicationId: number;
}

export interface ApplicationDetailsDTO {
  application: Application;
  user: User;
  steps: StepRegistrationDTO[];
  documents: DocumentDTO[];
  primaryMajor?: Major | null;
  secondaryMajor?: Major | null;
}