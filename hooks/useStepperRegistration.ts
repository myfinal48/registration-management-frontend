import { useRegistrationProgress, useCompleteStep4, useRegistrationStep } from "./useRegistration";
import { useSessions } from "./useSessions";
import { useMyApplicationBySession } from "./useApplication";
import { useApplicationDocuments } from "./useDocuments";
import { StepStatus, DocumentType, StepRegistrationDTO, type UploadedDocumentDTO } from "@/types";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient, UseMutationResult } from "@tanstack/react-query";
import { DocumentCacheKeys } from "@/lib/const";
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
  canProceedToNextStep: (currentStepNumber: number) => boolean;
  canProceedToRecap: () => boolean;
  percent: number;
  canSubmit: boolean;
  completeStep4: UseMutationResult<StepRegistrationDTO, AxiosError, void, unknown>;
  progressArray: StepStatus[];
}

export const useStepperRegistration = (): UseStepperRegistrationReturn => {
  const [currentStep, setCurrentStep] = useState(1);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();
  
  const queryClient = useQueryClient();
  const { data: progress } = useRegistrationProgress();
  const { data: step1Data } = useRegistrationStep(1);
  const { data: step2Data } = useRegistrationStep(2);
  const { data: step3Data } = useRegistrationStep(3);
  const { getActiveSessions } = useSessions();
  const { data: activeSessions } = getActiveSessions;
  const activeSession = activeSessions?.[0];
  const { data: application } = useMyApplicationBySession(activeSession?.id);
  const applicationId = application?.id;
  const { data: documents = [] } = useApplicationDocuments(applicationId);
  const completeStep4 = useCompleteStep4();

  const hasApplicationForActiveSession = !!application;

  const handleNext = () => {
    if (currentStep < 4) {
      if (!canProceedToNextStep(currentStep)) {
        toast.error(`Veuillez compléter l'étape ${currentStep} avant de continuer.`);
        return;
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      if (!canProceedToRecap()) {
        const missingDocs = REQUIRED_DOCUMENTS.filter(requiredType => 
          !documents.some(doc => doc.type === requiredType)
        );
        const missingDocNames = missingDocs.map(type => {
          switch(type) {
            case DocumentType.CNI_RECTO: return 'CNI (Recto)';
            case DocumentType.CNI_VERSO: return 'CNI (Verso)';
            case DocumentType.BIRTH_CERTIFICATE: return 'Acte de naissance';
            case DocumentType.DIPLOME_BAC: return 'Diplôme du Bac';
            case DocumentType.PHOTO_IDENTITE: return 'Photo d\'identité';
            default: return type;
          }
        });
        toast.error(`Documents manquants: ${missingDocNames.join(', ')}`);
        return;
      }
      // If step 4 is already validated and nothing changed, skip backend call
      const step4Status = progress?.[3];
      if (step4Status === StepStatus.VALIDATED) {
        handleNextFromStep4();
        return;
      }
      // If step 4 is IN_PROGRESS and the current data matches last saved snapshot, skip backend call
      if (step4Status === StepStatus.IN_PROGRESS) {
        const currentSnapshot = buildStep4Snapshot();
        const savedSnapshot = loadStep4Snapshot();
        if (savedSnapshot && areSnapshotsEqual(savedSnapshot, currentSnapshot)) {
          handleNextFromStep4();
          return;
        }
      }
      completeStep4.mutate(undefined, {
        onSuccess: () => {
          // Save snapshot after successful completion
          const currentSnapshot = buildStep4Snapshot();
          saveStep4Snapshot(currentSnapshot);
          handleNextFromStep4();
        },
        onError: (error) => {
          console.error('Erreur lors de la complétion de l\'étape 4:', error);
          toast.error('Erreur lors de la complétion de l\'étape 4. Veuillez réessayer.');
        }
      });
    }
  };

  // --- Snapshot helpers for step 4 to avoid redundant backend calls ---
  type Step4Snapshot = {
    step1Ready: boolean;
    step2Ready: boolean;
    step3Ready: boolean;
    requiredDocs: string[]; // format: `${type}:${fileName || ''}`
  };

  const SNAPSHOT_KEY = applicationId ? `registration_step4_snapshot_${applicationId}` : undefined;

  const buildStep4Snapshot = (): Step4Snapshot => {
    const stepHasData = (data: unknown) => !!(data && typeof data === 'object' && Object.keys(data as Record<string, unknown>).length > 0);
    const requiredSet = new Set(REQUIRED_DOCUMENTS.map(String));
    const requiredDocsValues = (documents as UploadedDocumentDTO[])
      .filter((d) => requiredSet.has(String(d.type)))
      .map((d) => `${String(d.type)}:${d.fileName ?? ''}`)
      .sort();
    return {
      step1Ready: stepHasData(step1Data?.dataObject),
      step2Ready: stepHasData(step2Data?.dataObject),
      step3Ready: stepHasData(step3Data?.dataObject),
      requiredDocs: requiredDocsValues,
    };
  };

  const loadStep4Snapshot = (): Step4Snapshot | null => {
    try {
      if (!SNAPSHOT_KEY || typeof window === 'undefined') return null;
      const raw = window.localStorage.getItem(SNAPSHOT_KEY);
      return raw ? JSON.parse(raw) as Step4Snapshot : null;
    } catch {
      return null;
    }
  };

  const saveStep4Snapshot = (snapshot: Step4Snapshot) => {
    try {
      if (!SNAPSHOT_KEY || typeof window === 'undefined') return;
      window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage errors
    }
  };

  const areSnapshotsEqual = (a: Step4Snapshot, b: Step4Snapshot) => {
    if (a.step1Ready !== b.step1Ready) return false;
    if (a.step2Ready !== b.step2Ready) return false;
    if (a.step3Ready !== b.step3Ready) return false;
    if (a.requiredDocs.length !== b.requiredDocs.length) return false;
    for (let i = 0; i < a.requiredDocs.length; i++) {
      if (a.requiredDocs[i] !== b.requiredDocs[i]) return false;
    }
    return true;
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNextFromStep4 = () => {
    queryClient.invalidateQueries({ queryKey: ["registration-progress"] });
    if (applicationId) {
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
    }
    setCurrentStep(5);
  };

  const isStepAccessible = (stepNumber: number) => {
    if (stepNumber === 1) return true;
    if (!progress) return false;
    
    const previousStepStatus = progress[stepNumber - 2];
    const currentStepStatus = progress[stepNumber - 1];
    
    // Allow access to rejected steps for modification
    if (currentStepStatus === StepStatus.REJECTED) return true;
    
    return previousStepStatus === StepStatus.IN_PROGRESS || previousStepStatus === StepStatus.VALIDATED;
  };

  const canProceedToNextStep = (currentStepNumber: number) => {
    if (!progress) return false;

    const currentStepStatus = progress[currentStepNumber - 1];
    // Allow moving forward if the step is in progress or already validated
    if (currentStepStatus === StepStatus.IN_PROGRESS || currentStepStatus === StepStatus.VALIDATED) return true;

    // If the current step was rejected, allow proceeding when user has provided data for the step.
    // This avoids flashing an error toast before backend updates the progress back to IN_PROGRESS.
    const hasDataForStep = (stepNumber: number) => {
      const dataObject = stepNumber === 1
        ? step1Data?.dataObject
        : stepNumber === 2
        ? step2Data?.dataObject
        : stepNumber === 3
        ? step3Data?.dataObject
        : undefined;
      return !!(dataObject && typeof dataObject === 'object' && Object.keys(dataObject as Record<string, unknown>).length > 0);
    };

    if (currentStepStatus === StepStatus.REJECTED && currentStepNumber >= 1 && currentStepNumber <= 3) {
      return hasDataForStep(currentStepNumber);
    }

    return false;
  };

  const REQUIRED_DOCUMENTS = [
    DocumentType.CNI_RECTO,
    DocumentType.CNI_VERSO,
    DocumentType.BIRTH_CERTIFICATE,
    DocumentType.DIPLOME_BAC,
    DocumentType.PHOTO_IDENTITE
  ];

  const canProceedToRecap = () => {
    if (!progress || !applicationId) return false;
    
    const uploadedDocumentTypes = documents.map(doc => doc.type);
    const allRequiredDocsUploaded = REQUIRED_DOCUMENTS.every(requiredType => 
      uploadedDocumentTypes.includes(requiredType)
    );
    
    if (!allRequiredDocsUploaded) {
      return false;
    }
    
    const step4Status = progress[3];
    return step4Status === StepStatus.IN_PROGRESS || step4Status === StepStatus.VALIDATED;
  };

  const progressArray = Array.isArray(progress) ? progress : [];
  
  
  const calculateProgressPercentage = () => {
    if (!progress || !Array.isArray(progress)) return 0;

    let percent = 0;
    const stepWeight = 25;
    const inProgressWeight = 12.5;
    const stepsData = [step1Data, step2Data, step3Data];

    for (let i = 0; i < 3; i++) {
      const stepHasData = stepsData[i] && stepsData[i]?.dataObject && Object.keys(stepsData[i]!.dataObject).length > 0;

      if (stepHasData) {
        if (progress[i] === StepStatus.VALIDATED) {
          percent += stepWeight;
        } else if (progress[i] === StepStatus.IN_PROGRESS) {
          percent += inProgressWeight;
        }
      }
    }

    const uploadedDocumentTypes = new Set(documents.map(doc => doc.type));
    const requiredDocsUploadedCount = REQUIRED_DOCUMENTS.filter(type => uploadedDocumentTypes.has(type)).length;
    
    if (REQUIRED_DOCUMENTS.length > 0) {
      const documentsPercentage = (requiredDocsUploadedCount / REQUIRED_DOCUMENTS.length) * stepWeight;
      percent += documentsPercentage;
    }

    return Math.min(Math.round(percent), 100);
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
    canProceedToNextStep,
    canProceedToRecap,
    percent,
    canSubmit,
    completeStep4,
    progressArray
  };
};