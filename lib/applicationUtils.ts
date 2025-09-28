import type { Application } from "@/types";

export function getApplicationStatus(application: Application | undefined) {
  if (!application) {
    return {
      isApproved: false,
      isSubmitted: false,
      isPending: false,
      isRejected: false,
    };
  }

  return {
    isApproved: application.applicationStatus === 'APPROVED',
    isSubmitted: application.applicationStatus === 'SUBMITTED',
    isPending: application.applicationStatus === 'PENDING_PAYMENT',
    isRejected: application.applicationStatus === 'REJECTED',
  };
}

export function getCurrentApplication(applications: Application[] | undefined) {
  return applications?.[0];
}