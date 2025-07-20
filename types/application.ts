import type { User, Session, StepRegistration } from "./index";
import type { UploadedDocument } from "./document";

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
  missing: string[];
  message: string;
};

export type StepStatusDTO = {
  stepNumber: number;
  status: string;
  lastModifiedDate: string;
};

export type Major = {
  id: number;
  name: string;
};

export type CandidateApplication = {
  id: number;
  user: User;
  applicationStatus: string;
  submissionDate: string;
  steps: StepStatusDTO[];
  primaryMajor?: Major;
  secondaryMajor?: Major;
  appeals?: Appeal[];
  session?: Session;
  assignedAgent?: User;
};

export type Appeal = {
  id: number;
  application: CandidateApplication;
  step: StepRegistration;
  reason: string;
  appealDate: string;
  response?: string;
  responseDate?: string;
  resolved: boolean;
  approved: boolean;
  documents?: UploadedDocument[];
};

export type CreateApplicationRequestDTO = {
  sessionId: number;
  userId: number;
  majorId: number;
  stepIds: number[];
};

export type SubmitAppealRequestDTO = {
  reason: string;
  documentIds?: number[];
  stepId?: number;
};