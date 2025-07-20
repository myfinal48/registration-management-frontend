"use client"

import { useState, useEffect } from "react"
import {
  useRegistrationProgress,
  useSubmitsteps,
} from "@/hooks/useRegistration"
import { Step1Form } from "./Step1Form"
import { Step2Form } from "@/components/modules/dashboard/candidate/registration/Step2Form"
import { Step3Form } from "@/components/modules/dashboard/candidate/registration/Step3Form"
import { RecapitulatifFinal } from "./RecapitulatifFinal"
import { StepStatus } from "@/types"
import {LockKeyhole, Unlock, Lock, Calendar, FileText, GraduationCap } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useMyApplications } from "@/hooks/useApplication"
import { DocumentUploadSection } from "@/components/modules/dashboard/candidate/documents/DocumentUploadSection";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useSessions } from "@/hooks/useSessions";

// Hook pour centraliser la logique de sélection de la candidature active
function useActiveApplication() {
  const { getActiveSessions } = useSessions();
  const activeSession = getActiveSessions.data?.[0];
  const { data: myApplicationsArray, isLoading: appsLoading } = useMyApplications();
  const myApplication = myApplicationsArray && myApplicationsArray.length > 0 ? myApplicationsArray[0] : null;
  const applicationId = myApplication ? myApplication.id : null;
  const hasApplicationForActiveSession = !!activeSession && myApplication && myApplication.session && myApplication.session.id === activeSession.id;
  return { applicationId, hasApplicationForActiveSession, appsLoading };
}

export function Registration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();
  useSession();
  const [allDocsUploaded, setAllDocsUploaded] = useState(false);

  const { applicationId, hasApplicationForActiveSession, appsLoading } = useActiveApplication();
  const { data: progress } = useRegistrationProgress();
  const sessionLoading = false; // déjà géré dans useActiveApplication

  // Liste des types de documents obligatoires (DIPLOME_SUP optionnel)
  const requiredDocumentTypes = [
    "CNI_RECTO",
    "CNI_VERSO",
    "ACTE_NAISSANCE",
    "DIPLOME_BAC",
    "PHOTO_IDENTITE"
  ];

  // Calcul de l'étape courante basé uniquement sur progress
  useEffect(() => {
    if (progress && progress.length > 0 && hasApplicationForActiveSession) {
      let nextStep = 1;
      for (let i = 0; i < progress.length; i++) {
        if (progress[i] === StepStatus.VALIDATED) {
          nextStep = i + 2;
        } else if (progress[i] === StepStatus.IN_PROGRESS || progress[i] === StepStatus.REJECTED) {
          nextStep = i + 1;
          break;
        }
      }
      nextStep = Math.min(nextStep, 5);
      setCurrentStep(nextStep);
    }
  }, [progress, hasApplicationForActiveSession]);

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  // Helper pour savoir si une étape est accessible (unlock)
  const isStepAccessible = (stepNumber: number) => {
    if (stepNumber === 1) return true;
    if (!progress) return false;
    return progress[stepNumber - 2] === StepStatus.VALIDATED;
  };

  // Calcul du pourcentage de progression (5 étapes)
  const totalSteps = 5;
  let completedSteps = progress ? progress.filter(s => s !== StepStatus.NOT_STARTED).length : 0;
  if (currentStep > 4 || (currentStep === 4 && allDocsUploaded)) {
    completedSteps = Math.max(completedSteps, 4);
  }
  const percent = Math.round((completedSteps / totalSteps) * 100);

  // Définir la condition de soumission possible
  const canSubmit = hasApplicationForActiveSession
    ? !!progress && progress.every((s) => s !== StepStatus.NOT_STARTED) && allDocsUploaded && !!primaryMajorId
    : true;

  const submitMutation = useSubmitsteps();
  const handleFinalSubmit = async () => {
    try {
      await submitMutation.mutateAsync();
    } catch {}
  };

  if (sessionLoading || appsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          <p className="text-gray-600">Chargement de votre dossier...</p>
        </div>
      </div>
    );
  }

  const renderWizard = () => (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Barre de progression */}
      <div className="mb-4">
        <Progress value={percent} />
        <div className="text-right text-xs text-gray-500 mt-1">
          {percent}% complété
        </div>
      </div>
      {/* Cartes récapitulatives */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">Mon dossier</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Carte Étape 1 - Informations personnelles */}
          <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 1 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="text-blue-600" />
                <span className="font-semibold">Informations personnelles</span>
              </div>
              {progress && progress[0] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 1 || isStepAccessible(1) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Nom, prénom, genre, date de naissance, nationalité</div>
          </div>
          {/* Carte Étape 2 - Coordonnées */}
          <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 2 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="text-blue-600" />
                <span className="font-semibold">Coordonnées</span>
              </div>
              {progress && progress[1] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 2 || isStepAccessible(2) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Téléphone, email, adresse</div>
          </div>
          {/* Carte Étape 3 - Formation */}
          <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 3 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="text-blue-600" />
                <span className="font-semibold">Formation</span>
              </div>
              {progress && progress[2] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 3 || isStepAccessible(3) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">École précédente, niveau d&apos;éducation, diplôme</div>
          </div>
        </div>
      </div>
      {/* Formulaire de l'étape courante */}
      <div className="min-h-[600px]">
        {currentStep === 1 && (
          <Step1Form
            onNext={handleNext}
            status={hasApplicationForActiveSession && progress ? progress[0] ?? null : null}
          />
        )}
        {currentStep === 2 && (
          <Step2Form
            onNext={handleNext}
            onPrevious={handlePrevious}
            status={hasApplicationForActiveSession && progress ? progress[1] ?? null : null}
          />
        )}
        {currentStep === 3 && (
          <Step3Form
            onComplete={handleNext}
            onPrevious={handlePrevious}
            status={hasApplicationForActiveSession && progress ? progress[2] ?? null : null}
          />
        )}
        {currentStep === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Étape 4 : Upload des documents</h2>
            <DocumentUploadSection
              applicationId={typeof applicationId === 'number' ? applicationId : -1}
              requiredDocs={requiredDocumentTypes}
              onAllDocsUploaded={setAllDocsUploaded}
            />
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={handlePrevious}>Retour</Button>
              <Button onClick={handleNext} disabled={!allDocsUploaded}>Suivant</Button>
            </div>
            {!allDocsUploaded && (
              <div className="text-red-600 mt-2">Veuillez téléverser tous les documents obligatoires pour continuer.</div>
            )}
          </div>
        )}
        {currentStep === 5 && (
          <RecapitulatifFinal
            step1Data={undefined}
            step2Data={undefined}
            step3Data={undefined}
            documents={[]}
            majors={[]}
            primaryMajorId={primaryMajorId}
            secondaryMajorId={secondaryMajorId}
            onPrimaryMajorChange={setPrimaryMajorId}
            onSecondaryMajorChange={setSecondaryMajorId}
            onPrevious={handlePrevious}
            canSubmit={canSubmit}
          />
        )}
      </div>
      {currentStep === 5 && (
        <div className="flex justify-end mt-6">
          <Button onClick={handleFinalSubmit} disabled={!canSubmit || submitMutation.isPending}>
            {submitMutation.isPending ? "Soumission..." : "Soumettre ma candidature"}
          </Button>
        </div>
      )}
    </div>
  );

  if (hasApplicationForActiveSession) {
    return renderWizard();
  }

  if (!hasApplicationForActiveSession) {
    return (
      <div className="w-full max-w-6xl mx-auto space-y-8">
        <div className="mb-4">
          <Progress value={percent} />
          <div className="text-right text-xs text-gray-500 mt-1">
            {percent}% complété
          </div>
        </div>
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Mon dossier</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 1 ? "ring-2 ring-blue-500" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="text-blue-600" />
                  <span className="font-semibold">Informations personnelles</span>
                </div>
                {progress && progress[0] === StepStatus.VALIDATED ? (
                  <LockKeyhole className="text-green-500 fill-green-500" />
                ) : currentStep === 1 || isStepAccessible(1) ? (
                  <Unlock className="text-green-500" />
                ) : (
                  <Lock className="text-gray-400" />
                )}
              </div>
              <div className="text-sm text-gray-600">Nom, prénom, genre, date de naissance, nationalité</div>
            </div>
            <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 2 ? "ring-2 ring-blue-500" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileText className="text-blue-600" />
                  <span className="font-semibold">Coordonnées</span>
                </div>
                {progress && progress[1] === StepStatus.VALIDATED ? (
                  <LockKeyhole className="text-green-500 fill-green-500" />
                ) : currentStep === 2 || isStepAccessible(2) ? (
                  <Unlock className="text-green-500" />
                ) : (
                  <Lock className="text-gray-400" />
                )}
              </div>
              <div className="text-sm text-gray-600">Téléphone, email, adresse</div>
            </div>
            <div className={`rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 3 ? "ring-2 ring-blue-500" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="text-blue-600" />
                  <span className="font-semibold">Formation</span>
                </div>
                {progress && progress[2] === StepStatus.VALIDATED ? (
                  <LockKeyhole className="text-green-500 fill-green-500" />
                ) : currentStep === 3 || isStepAccessible(3) ? (
                  <Unlock className="text-green-500" />
                ) : (
                  <Lock className="text-gray-400" />
                )}
              </div>
              <div className="text-sm text-gray-600">École précédente, niveau d&apos;éducation, diplôme</div>
            </div>
          </div>
        </div>
        <div className="min-h-[600px]">
          {currentStep === 1 && (
            <Step1Form
              onNext={handleNext}
              status={hasApplicationForActiveSession && progress ? progress[0] ?? null : null}
            />
          )}
          {currentStep === 2 && (
            <Step2Form
              onNext={handleNext}
              onPrevious={handlePrevious}
              status={hasApplicationForActiveSession && progress ? progress[1] ?? null : null}
            />
          )}
          {currentStep === 3 && (
            <Step3Form
              onComplete={handleNext}
              onPrevious={handlePrevious}
              status={hasApplicationForActiveSession && progress ? progress[2] ?? null : null}
            />
          )}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Étape 4 : Upload des documents</h2>
              <DocumentUploadSection
                applicationId={typeof applicationId === 'number' ? applicationId : 0}
                requiredDocs={requiredDocumentTypes}
                onAllDocsUploaded={setAllDocsUploaded}
              />
              <div className="flex justify-between mt-8">
                <Button variant="outline" onClick={handlePrevious}>Retour</Button>
                <Button onClick={handleNext} disabled={!allDocsUploaded}>Suivant</Button>
              </div>
              {!allDocsUploaded && (
                <div className="text-red-600 mt-2">Veuillez téléverser tous les documents obligatoires pour continuer.</div>
              )}
            </div>
          )}
        </div>
        {currentStep === 5 && (
          <div className="flex justify-end mt-6">
            <Button onClick={handleFinalSubmit} disabled={!canSubmit || submitMutation.isPending}>
              {submitMutation.isPending ? "Soumission..." : "Soumettre ma candidature"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  // 3. Si showWizard est true (création locale), on affiche le wizard vide (étapes à remplir, upload, choix filière)
  // La création réelle de la candidature se fait dans RecapitulatifFinal lors du clic sur "Soumettre ma candidature"
  return renderWizard();
}
