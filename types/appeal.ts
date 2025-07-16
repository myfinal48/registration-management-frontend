// Types pour la gestion des recours (appeals)

export type AppealResponse = {
  id: number;
  reason: string;
  appealDate: string;
  response?: string;
  responseDate?: string;
  resolved: boolean;
  approved: boolean;
};

export type SubmitAppealRequest = {
  reason: string;
  stepId?: number;
  documentIds?: number[];
};

export interface RespondToAppealRequestDTO {
  response: string;
  approved: boolean;
} 