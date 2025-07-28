import { useState } from "react";
import { useSessions } from "@/hooks/useSessions";
import { useMyApplicationBySession } from "@/hooks/useApplication";
import { useRegistrationProgress, useSaveStep4 } from "@/hooks/useRegistration";
import { StepStatus } from "@/types/registration";
import { StepRegistration } from "@/types";
import { queryClient } from "@/providers";
import { DocumentCacheKeys } from "@/lib/const";
import { UseMutationResult } from "@tanstack/react-query";
import { AxiosError } from "axios";


interface UseStepperRegistrationReturn {
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  primaryMajorId: number | undefined;
  setPrimaryMajorId: React.Dispatch<React.SetStateAction<number | undefined>>;
  secondaryMajorId: number | undefined;
  setSecondaryMajorId: React.Dispatch<React.SetStateAction<number | undefined>>;
  progress: StepStatus[] | undefined;
  applicationId: number | undefined;
  hasApplicationForActiveSession: boolean;
  handleNext: () => void;
  handlePrevious: () => void;
  isStepAccessible: (stepNumber: number) => boolean;
  percent: number;
  canSubmit: boolean;
  saveStep4: UseMutationResult<StepRegistration, AxiosError, void, unknown>;
  progressArray: StepStatus[];
}

export const useStepperRegistration = (): UseStepperRegistrationReturn => {
  const [currentStep, setCurrentStep] = useState(1);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();

  const { data: progress } = useRegistrationProgress();
  const { getActiveSessions } = useSessions();
  const { data: activeSessions } = getActiveSessions;
  const activeSession = activeSessions?.[0];
  const { data: application } = useMyApplicationBySession(activeSession?.id);

  const applicationId = application?.id;
  const hasApplicationForActiveSession = !!application;

  const saveStep4 = useSaveStep4();

  const handleNext = () => {
    if (currentStep < 4) {
      queryClient.invalidateQueries({ queryKey: ["registration-progress"] });
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      handleNextFromStep4();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNextFromStep4 = () => {
    // Invalider les caches et passer à l'étape 5
    queryClient.invalidateQueries({ queryKey: ["registration-progress"] });
    if (applicationId) {
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
    }
    setCurrentStep(5);
  };

  const isStepAccessible = (stepNumber: number) => {
    if (stepNumber === 1) return true;
    if (!progress) return false;
    return progress[stepNumber - 2] === StepStatus.VALIDATED;
  };

  const progressArray = Array.isArray(progress) ? progress : [];
  const totalSteps = 5;
  let completedSteps = progressArray.filter(s => s !== StepStatus.NOT_STARTED).length;
  if (currentStep >= 4) {
    completedSteps = Math.max(completedSteps, 4);
  }
  const percent = Math.round((completedSteps / totalSteps) * 100);

  const canSubmit = hasApplicationForActiveSession
    ? progressArray.length >= 3 && progressArray.slice(0, 3).every((s) => s === StepStatus.VALIDATED)
    : false;

  return {
    currentStep,
    setCurrentStep,
    primaryMajorId,
    setPrimaryMajorId,
    secondaryMajorId,
    setSecondaryMajorId,
    progress,
    applicationId,
    hasApplicationForActiveSession,
    handleNext,
    handlePrevious,

    isStepAccessible,
    percent,
    canSubmit,
    saveStep4,
    progressArray
  };
};