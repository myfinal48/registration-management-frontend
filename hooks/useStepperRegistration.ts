import { useState } from "react";
import { useSessions } from "@/hooks/useSessions";
import { useMyApplicationBySession } from "@/hooks/useApplication";
import { useRegistrationProgress, useCompleteStep4 } from "@/hooks/useRegistration";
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
  completeStep4: UseMutationResult<StepRegistration, AxiosError, void, unknown>;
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

  const completeStep4 = useCompleteStep4();

  const handleNext = () => {
    if (currentStep < 4) {
      queryClient.invalidateQueries({ queryKey: ["registration-progress"] });
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      // Compléter automatiquement l'étape 4 avant de passer à l'étape 5
      completeStep4.mutate(undefined, {
        onSuccess: () => {
          handleNextFromStep4();
        },
        onError: (error) => {
          console.error('Erreur lors de la complétion de l\'\u00e9tape 4:', error);
        }
      });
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
    
    // Pour accéder à l'étape N, l'étape N-1 doit être IN_PROGRESS ou VALIDATED
    const previousStepStatus = progress[stepNumber - 2];
    return previousStepStatus === StepStatus.IN_PROGRESS || previousStepStatus === StepStatus.VALIDATED;
  };

  const progressArray = Array.isArray(progress) ? progress : [];
  
  // Calculer le pourcentage localement basé sur les données de progrès
  const calculateProgressPercentage = () => {
    if (!progress || !Array.isArray(progress)) return 0;
    
    let percent = 0;
    // Étapes 1-3 : 20% chacune si IN_PROGRESS ou VALIDATED
    for (let i = 0; i < 3; i++) {
      if (progress[i] === StepStatus.IN_PROGRESS || progress[i] === StepStatus.VALIDATED) {
        percent += 20;
      }
    }
    // Étape 4 : 20% si VALIDATED
    if (progress[3] === StepStatus.VALIDATED) {
      percent += 20;
    }
    return Math.min(percent, 100);
  };
  
  const percent = calculateProgressPercentage();

  const canSubmit = hasApplicationForActiveSession
    ? progressArray.length >= 3 && progressArray.slice(0, 3).every((s) => s === StepStatus.IN_PROGRESS || s === StepStatus.VALIDATED)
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
    completeStep4,
    progressArray
  };
};