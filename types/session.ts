export interface Session {
  id: number;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
  isActive?: boolean;
}

export interface CreateSessionRequest {
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
}

export interface UpdateSessionRequest {
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
} 