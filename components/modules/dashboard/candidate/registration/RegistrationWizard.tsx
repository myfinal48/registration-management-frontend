"use client"

import { useState, useEffect } from "react"
import {
  useRegistrationProgress,
  useRegistrationStep,
} from "@/hooks/useRegistration"
import { registrationService } from "@/services/registrationService"
import { Step1Form } from "./Step1Form"
import { Step2Form } from "@/components/modules/dashboard/candidate/registration/Step2Form"
import { Step3Form } from "@/components/modules/dashboard/candidate/registration/Step3Form"
import { RecapitulatifFinal } from "./RecapitulatifFinal"
import { StepStatus, type Step1Data, type Step2Data, type Step3Data, type StepRegistration, type Major } from "@/types/registration"
import {LockKeyhole, Unlock, Lock, Calendar, FileText, GraduationCap } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useActiveSession, useMyApplications } from "@/hooks/useApplication"
import { DocumentUploadForm } from "@/components/modules/dashboard/candidate/documents/DocumentUploadForm";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/axios";
import { useSession } from "next-auth/react";
import { useApplicationDocuments } from "@/hooks/useDocuments";

export function RegistrationWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [majors, setMajors] = useState<Major[]>([]);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();
  useSession(); // Si tu n'utilises pas session, retire la variable
  // (showWizard supprimé car inutilisé)
  const [creationError, setCreationError] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<number | null>(null);
  // (loading supprimé car inutilisé)

  // Récupérer la liste des filières au montage
  useEffect(() => {
    apiClient.get("/majors").then(res => setMajors(res.data)).catch(() => setMajors([]));
  }, []);

  const { data: progress } = useRegistrationProgress()
  const { data: step1Data } = useRegistrationStep(1)
  const { data: step2Data } = useRegistrationStep(2)
  const { data: step3Data } = useRegistrationStep(3)


  const { data: activeSession, isLoading: sessionLoading } = useActiveSession();
  const { data: myApplications, isLoading: appsLoading } = useMyApplications();

  // Vérifier s'il existe une candidature pour la session active
  const hasApplicationForActiveSession = !!activeSession && myApplications?.some(
    (app) => app.sessionId === activeSession.id
  );
  // Si une candidature existe déjà, on initialise applicationId avec son id
  useEffect(() => {
    if (activeSession && myApplications) {
      const currentApplication = myApplications.find(app => app.sessionId === activeSession.id);
      if (currentApplication && applicationId !== currentApplication.id) {
        setApplicationId(currentApplication.id);
      }
    }
  }, [activeSession, myApplications]);

  // Liste des types de documents obligatoires (DIPLOME_SUP optionnel)
  const requiredDocumentTypes = [
    "CNI_RECTO",
    "CNI_VERSO",
    "ACTE_NAISSANCE",
    "DIPLOME_BAC",
    "PHOTO_IDENTITE"
  ];
  const { data: documents } = useApplicationDocuments(typeof applicationId === 'number' ? applicationId : undefined);
  const allDocsUploaded = requiredDocumentTypes.every(type =>
    documents?.some((doc: { type: string }) => doc.type === type)
  );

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
      // S'assurer que l'étape ne dépasse pas 5 (4 étapes + récapitulatif)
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

  const getStepData = <T,>(stepData: StepRegistration | null): T | undefined => {
    if (!stepData) return undefined
    try {
      return registrationService.parseStepData<T>(stepData)
    } catch (error) {
      console.error("Erreur lors du parsing des données:", error)
      return undefined
    }
  }


  // Helper pour savoir si une étape est accessible (unlock)
  const isStepAccessible = (stepNumber: number) => {
    if (stepNumber === 1) return true;
    if (!progress) return false;
    // L'étape N est accessible si l'étape N-1 est validée
    return progress[stepNumber - 2] === StepStatus.VALIDATED;
  };

  // Calcul du pourcentage de progression (5 étapes)
  const totalSteps = 5;
  // On ne compte l'étape 4 comme complétée que si tous les documents sont uploadés
  let completedSteps = progress ? progress.filter(s => s !== StepStatus.NOT_STARTED).length : 0;
  if (currentStep > 4 || (currentStep === 4 && allDocsUploaded)) {
    completedSteps = Math.max(completedSteps, 4);
  }
  const percent = Math.round((completedSteps / totalSteps) * 100);

  // Ajoute cette fonction pour passer à l'étape suivante après upload
  const handleDocumentUploadNext = () => {
    // On ne passe à l'étape suivante que si tous les documents sont uploadés
    if (currentStep === 4 && allDocsUploaded) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Définir la condition de soumission possible
  const canSubmit = hasApplicationForActiveSession
    ? !!progress && progress.every((s) => s !== StepStatus.NOT_STARTED) && allDocsUploaded && !!primaryMajorId
    : true;

 

  // Handler pour soumettre la candidature
  const handleFinalSubmit = async () => {
    setCreationError(null);
    try {
      await apiClient.post('/applications/submit');
      // Affiche succès, etc.
    } catch {
      setCreationError('Erreur lors de la soumission.');
    } finally {
      // setLoading(false); // This line was removed as per the edit hint.
    }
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

  // Structure commune pour le wizard (création ou édition)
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
            initialData={hasApplicationForActiveSession ? (() => {
              const data = getStepData<Step1Data>(step1Data ?? null)
              if (!data) return undefined
              let idType = data.idType as string;
              if (idType === "BIRTH_CERTIFICATE") idType = "ACTE_NAISSANCE";
              return {
                ...data,
                firstNames: Array.isArray(data.firstNames)
                  ? data.firstNames.map((fn) => ({ value: fn }))
                  : [],
                idType: idType as 'CNI' | 'PASSPORT' | 'ACTE_NAISSANCE',
              }
            })() : undefined}
            onNext={handleNext}
            status={hasApplicationForActiveSession && progress ? progress[0] ?? null : null}
          />
        )}
        {currentStep === 2 && (
          <Step2Form
            initialData={hasApplicationForActiveSession ? getStepData<Step2Data>(step2Data ?? null) : undefined}
            onNext={handleNext}
            onPrevious={handlePrevious}
            status={hasApplicationForActiveSession && progress ? progress[1] ?? null : null}
          />
        )}
        {currentStep === 3 && (
          <Step3Form
            initialData={hasApplicationForActiveSession ? getStepData<Step3Data>(step3Data ?? null) : undefined}
            onComplete={handleNext}
            onPrevious={handlePrevious}
            status={hasApplicationForActiveSession && progress ? progress[2] ?? null : null}
          />
        )}
        {currentStep === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Étape 4 : Upload des documents</h2>
            <DocumentUploadForm applicationId={typeof applicationId === 'number' ? applicationId : -1} onUploadSuccess={handleDocumentUploadNext} />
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
            step1Data={hasApplicationForActiveSession ? getStepData<Step1Data>(step1Data ?? null) : undefined}
            step2Data={hasApplicationForActiveSession ? getStepData<Step2Data>(step2Data ?? null) : undefined}
            step3Data={hasApplicationForActiveSession ? getStepData<Step3Data>(step3Data ?? null) : undefined}
            documents={hasApplicationForActiveSession ? documents : []}
            majors={majors}
            primaryMajorId={primaryMajorId}
            secondaryMajorId={secondaryMajorId}
            onPrimaryMajorChange={setPrimaryMajorId}
            onSecondaryMajorChange={setSecondaryMajorId}
            onPrevious={handlePrevious}
            canSubmit={canSubmit}
          />
        )}
      </div>
      {/* Exemple de bouton de soumission à placer sous RecapitulatifFinal */}
      {currentStep === 5 && (
        <div className="flex justify-end mt-6">
          <Button onClick={handleFinalSubmit} disabled={!canSubmit}>Soumettre ma candidature</Button>
        </div>
      )}
    </div>
  );

  // 1. Si une candidature existe déjà pour la session active, on affiche directement le wizard (pas de bouton)
  if (hasApplicationForActiveSession) {
    return renderWizard();
  }

  // 2. Si aucune candidature n'existe, on affiche le bouton "Nouvelle candidature"
  if (!hasApplicationForActiveSession) {
    // Affiche le formulaire local, les étapes, l'upload, le choix de filière, et le bouton 'Créer ma candidature' si tout est rempli
    return (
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
              initialData={hasApplicationForActiveSession ? (() => {
                const data = getStepData<Step1Data>(step1Data ?? null)
                if (!data) return undefined
                let idType = data.idType as string;
                if (idType === "BIRTH_CERTIFICATE") idType = "ACTE_NAISSANCE";
                return {
                  ...data,
                  firstNames: Array.isArray(data.firstNames)
                    ? data.firstNames.map((fn) => ({ value: fn }))
                    : [],
                  idType: idType as 'CNI' | 'PASSPORT' | 'ACTE_NAISSANCE',
                }
              })() : undefined}
              onNext={handleNext}
              status={hasApplicationForActiveSession && progress ? progress[0] ?? null : null}
            />
          )}
          {currentStep === 2 && (
            <Step2Form
              initialData={hasApplicationForActiveSession ? getStepData<Step2Data>(step2Data ?? null) : undefined}
              onNext={handleNext}
              onPrevious={handlePrevious}
              status={hasApplicationForActiveSession && progress ? progress[1] ?? null : null}
            />
          )}
          {currentStep === 3 && (
            <Step3Form
              initialData={hasApplicationForActiveSession ? getStepData<Step3Data>(step3Data ?? null) : undefined}
              onComplete={handleNext}
              onPrevious={handlePrevious}
              status={hasApplicationForActiveSession && progress ? progress[2] ?? null : null}
            />
          )}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Étape 4 : Upload des documents</h2>
              <DocumentUploadForm applicationId={typeof applicationId === 'number' ? applicationId : -1} onUploadSuccess={handleDocumentUploadNext} />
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
              step1Data={hasApplicationForActiveSession ? getStepData<Step1Data>(step1Data ?? null) : undefined}
              step2Data={hasApplicationForActiveSession ? getStepData<Step2Data>(step2Data ?? null) : undefined}
              step3Data={hasApplicationForActiveSession ? getStepData<Step3Data>(step3Data ?? null) : undefined}
              documents={hasApplicationForActiveSession ? documents : []}
              majors={majors}
              primaryMajorId={primaryMajorId}
              secondaryMajorId={secondaryMajorId}
              onPrimaryMajorChange={setPrimaryMajorId}
              onSecondaryMajorChange={setSecondaryMajorId}
              onPrevious={handlePrevious}
              canSubmit={canSubmit}
            />
          )}
        </div>
        {/* Exemple de bouton de soumission à placer sous RecapitulatifFinal */}
        {currentStep === 5 && (
          <div className="flex justify-end mt-6">
            <Button onClick={handleFinalSubmit} disabled={!canSubmit}>Soumettre ma candidature</Button>
          </div>
        )}
        {creationError && <p className="mt-2 text-red-600">{creationError}</p>}
      </div>
    );
  }

  // 3. Si showWizard est true (création locale), on affiche le wizard vide (étapes à remplir, upload, choix filière)
  // La création réelle de la candidature se fait dans RecapitulatifFinal lors du clic sur "Soumettre ma candidature"
  return renderWizard();
}
