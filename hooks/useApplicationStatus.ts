import { useMyApplications } from './useApplication';

export const useApplicationStatus = () => {
  const { data: applications, isLoading } = useMyApplications();
  
  const currentApplication = applications?.[0];
  const isApproved = currentApplication?.applicationStatus === 'APPROVED';
  const isSubmitted = currentApplication?.applicationStatus === 'SUBMITTED';
  const isPending = currentApplication?.applicationStatus === 'PENDING';
  const isRejected = currentApplication?.applicationStatus === 'REJECTED';
  
  return {
    currentApplication,
    isApproved,
    isSubmitted,
    isPending,
    isRejected,
    isLoading
  };
};