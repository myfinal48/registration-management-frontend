// Types pour la gestion des candidatures (applications)

export type Major = {
  id: number;
  name: string;
};

export type StepStatusDTO = {
  stepNumber: number;
  status: string;
  lastModifiedDate: string;
};

export type CandidateApplication = {
  id: number;
  userId: number;
  userEmail: string;
  applicationStatus: string;
  submissionDate: string;
  sessionId: number; // Ajouté pour la vérification session
  primaryMajor?: Major;
  secondaryMajor?: Major;
  steps: StepStatusDTO[];
};

export type CreateApplicationRequest = {
  sessionId: number;
  userId: number;
  majorId: number;
  stepIds: number[];
  secondaryMajorId?: number;
}; 