export interface StatisticsDetail {
  id: number;
  sessionId: number;
  sessionName: string;
  sessionYear: string;
  receivedAmount: number;
  applicationCount: number;
  expectedAmount: number;
  rejectionRate: number;
  calculatedDate: string;
  registrationFee: number;
  completedPaymentsCount: number;
  pendingPaymentsCount: number;
  completedPaymentsAmount: number;
  pendingPaymentsAmount: number;
  submittedApplicationsCount: number;
  approvedApplicationsCount: number;
  rejectedApplicationsCount: number;
  inProgressApplicationsCount: number;
  applications: ApplicationDetail[];
}

export interface ApplicationDetail {
  applicationId: number;
  userId: number;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  applicationStatus: string;
  submissionDate: string;
  paymentStatus: string;
  paymentAmount: number;
  paymentDate: string | null;
}

export interface RefreshStatistics {
  id: number;
  sessionId: number;
  sessionName: string;
  sessionYear: string;
  receivedAmount: number;
  applicationCount: number;
  expectedAmount: number;
  rejectionRate: number;
  calculatedDate: string;
}