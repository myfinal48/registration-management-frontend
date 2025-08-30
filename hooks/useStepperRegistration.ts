import { useRegistrationProgress, useCompleteStep4 } from "./useRegistration";
import { useSessions } from "./useSessions";
import { useMyApplicationBySession } from "./useApplication";
import { useApplicationDocuments } from "./useDocuments";
import { StepStatus, DocumentType } from "@/types";
import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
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
  canProceedToNextStep: (currentStepNumber: number) => boolean;
  canProceedToRecap: () => boolean;
  percent: number;
  canSubmit: boolean;
  completeStep4: UseMutationResult<StepRegistration, AxiosError, void, unknown>;
  progressArray: StepStatus[];
}

export const useStepperRegistration = (): UseStepperRegistrationReturn => {
  const [currentStep, setCurrentStep] = useState(1);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();
  
  const queryClient = useQueryClient();
  const { data: progress } = useRegistrationProgress();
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
      // Vérifier que l'étape actuelle a des données valides avant de continuer
      if (!canProceedToNextStep(currentStep)) {
        toast.error(`Veuillez compléter l'étape ${currentStep} avant de continuer.`);
        return;
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      // Vérifier que tous les documents obligatoires sont uploadés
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
      // Compléter automatiquement l'étape 4 avant de passer à l'étape 5
      completeStep4.mutate(undefined, {
        onSuccess: () => {
          handleNextFromStep4();
        },
        onError: (error) => {
          console.error('Erreur lors de la complétion de l\'étape 4:', error);
          toast.error('Erreur lors de la complétion de l\'étape 4. Veuillez réessayer.');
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

  // Vérifier si on peut procéder à l'étape suivante
  const canProceedToNextStep = (currentStepNumber: number) => {
    if (!progress) return false;
    
    // L'étape actuelle doit être IN_PROGRESS ou VALIDATED pour pouvoir passer à la suivante
    const currentStepStatus = progress[currentStepNumber - 1];
    return currentStepStatus === StepStatus.IN_PROGRESS || currentStepStatus === StepStatus.VALIDATED;
  };


  // Liste des documents obligatoires
  const REQUIRED_DOCUMENTS = [
    DocumentType.CNI_RECTO,
    DocumentType.CNI_VERSO,
    DocumentType.BIRTH_CERTIFICATE,
    DocumentType.DIPLOME_BAC,
    DocumentType.PHOTO_IDENTITE
    // DIPLOME_SUP n'est pas obligatoire selon le label "pas obligatoire"
  ];

  // Vérifier si on peut accéder au récapitulatif (tous les documents obligatoires uploadés)
  const canProceedToRecap = () => {
    if (!progress || !applicationId) return false;
    
    // Vérifier que tous les documents obligatoires sont uploadés
    const uploadedDocumentTypes = documents.map(doc => doc.type);
    const allRequiredDocsUploaded = REQUIRED_DOCUMENTS.every(requiredType => 
      uploadedDocumentTypes.includes(requiredType)
    );
    
    if (!allRequiredDocsUploaded) {
      return false;
    }
    
    // Vérifier également le statut de l'étape 4
    const step4Status = progress[3]; // Étape 4 (index 3)
    return step4Status === StepStatus.IN_PROGRESS || step4Status === StepStatus.VALIDATED;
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
    canProceedToNextStep,
    canProceedToRecap,
    percent,
    canSubmit,
    completeStep4,
    progressArray
  };
};