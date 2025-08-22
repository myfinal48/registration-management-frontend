

export interface PaymentDTO {
  id: number;
  stripeSessionId: string;
  stripePaymentIntentId: string;
  amount: number;
  currency: string;
  status: "PENDING" | "COMPLETED" | "CANCELLED";
  createdDate: string;
  paidDate: string | null;
  cancelledDate?: string | null;
}

export interface PaymentDetailDTO extends PaymentDTO {
  userInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
}

export interface CreateSessionResponse {
  sessionId: string;
  url: string;
}

export interface RegistrationFee {
  amount: number;
  currency: string;
}

export interface Session {
  id: number;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
}

export interface Major {
  id: number;
  name: string;
  description: string;
  code: string;
  active: boolean;
}

export interface PaymentTableData {
  session: string;
  year: string;
  major: string;
  amount: string;
  paymentStatus: string;
  status: string;
}

export interface ApplicationDTO {
  id: number;
  userId: number;
  assignedAgentId: number;
  sessionId: number;
  applicationStatus: "PENDING" | "APPROVED" | "REJECTED" | "UNDER_REVIEW";
  submissionDate: string;
  primaryMajorId: number;
  secondaryMajorId: number;
  stepIds: number[];
  appealIds: number[];
}

export interface PaymentStatusResponse {
  hasPaid: boolean;
  status: "COMPLETED" | "PENDING" | "CANCELLED" | "NOT_FOUND";
  message?: string;
}

export interface PaymentHistoryResponse {
  payments: PaymentDTO[];
  total: number;
  page: number;
  limit: number;
}

export enum PaymentStatus {
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    PENDING = "PENDING",
    NOT_PAID = "NOT_PAID"
}

