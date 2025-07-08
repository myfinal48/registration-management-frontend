export interface AppealResponseDTO {
  id: number;
  reason: string;
  appealDate: string;
  response?: string;
  responseDate?: string;
  resolved: boolean;
  approved: boolean;
}

export interface SubmitAppealRequestDTO {
  reason: string;
  stepId?: number;
  documentIds?: number[];
}

export interface RespondToAppealRequestDTO {
  response: string;
  approved: boolean;
} 