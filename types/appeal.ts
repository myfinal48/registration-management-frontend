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

export type Appeal = {
  id: number;
  application: unknown; // à typer si besoin
  step: unknown; // à typer si besoin
  reason: string;
  appealDate: string;
  response?: string;
  responseDate?: string;
  resolved: boolean;
  approved: boolean;
  documents?: unknown[]; // à typer si besoin
};

export type SubmitAppealRequestDTO = {
  reason: string;
  documentIds?: number[];
  stepId?: number;
}; 