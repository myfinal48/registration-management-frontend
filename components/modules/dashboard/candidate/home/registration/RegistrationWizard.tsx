"use client"

import { useState, useEffect } from "react"
import {
  useRegistrationProgress,
  useRegistrationStep,
  useCanModifyStep,
  useAllStepsValidated,
  useSubmitApplication,
} from "@/hooks/useRegistration"
import { registrationService } from "@/services/registrationService"
import { Step1Form } from "./Step1Form"
import { Step2Form } from "@/components/modules/dashboard/candidate/home/registration/Step2Form"
import { Step3Form } from "@/components/modules/dashboard/candidate/home/registration/Step3Form"
import { RecapitulatifFinal } from "./RecapitulatifFinal"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StepStatus, type Step1Data, type Step2Data, type Step3Data, type StepRegistration, type Major } from "@/types/registration"
import { RegistrationProgressComponent } from "./RegistrationProgress"
import { SubmitAppealForm } from "@/components/modules/dashboard/candidate/home/appeals/SubmitAppealForm"
import { useUserDocuments } from "@/hooks/useDocuments"
import { Calendar, Unlock, Lock, GraduationCap, FileText, CheckCircle, AlertCircle, LockKeyhole } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useCreateAndSubmitApplication, useActiveSession, useMyApplications } from "@/hooks/useApplication"
import { DocumentUploadForm } from "@/components/modules/dashboard/candidate/home/documents/DocumentUploadForm";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/axios";
import { useSession } from "next-auth/react";

export function RegistrationWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [majors, setMajors] = useState<Major[]>([]);
  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>();
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>();
  const { data: session } = useSession();
  const [showWizard, setShowWizard] = useState(false);
  const [creationError, setCreationError] = useState<string | null>(null);

  // Récupérer la liste des filières au montage
  useEffect(() => {
    apiClient.get("/majors").then(res => setMajors(res.data)).catch(() => setMajors([]));
  }, []);

  const { data: progress, isLoading: progressLoading } = useRegistrationProgress()
  const { data: step1Data } = useRegistrationStep(1)
  const { data: step2Data } = useRegistrationStep(2)
  const { data: step3Data } = useRegistrationStep(3)
  const { data: allStepsValidated } = useAllStepsValidated()
  const { data: canModifyStep1 } = useCanModifyStep(1)
  const { data: canModifyStep2 } = useCanModifyStep(2)
  const { data: canModifyStep3 } = useCanModifyStep(3)

  const { data: documents } = useUserDocuments()
  const { data: activeSession, isLoading: sessionLoading } = useActiveSession();
  const { data: myApplications, isLoading: appsLoading } = useMyApplications();

  const { mutate: submitApplication, isPending: isSubmitting, isSuccess, isError } = useSubmitApplication();
  const { mutate: createApplication, isPending: isCreating } = useCreateAndSubmitApplication();

  // Déterminer l'étape courante basée sur le progrès
  useEffect(() => {
    if (progress && progress.length > 0) {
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
  }, [progress]);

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

  const canModifyCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return canModifyStep1 ?? true
      case 2:
        return canModifyStep2 ?? true
      case 3:
        return canModifyStep3 ?? true
      default:
        return false
    }
  }

  // Helper pour savoir si une étape est accessible (unlock)
  const isStepAccessible = (stepNumber: number) => {
    if (stepNumber === 1) return true;
    if (!progress) return false;
    // L'étape N est accessible si l'étape N-1 est validée
    return progress[stepNumber - 2] === StepStatus.VALIDATED;
  };

  // Calcul du pourcentage de progression (4 étapes)
  const totalSteps = 4;
  const completedSteps = progress ? progress.filter(s => s !== StepStatus.NOT_STARTED).length : 0;
  const percent = Math.round((completedSteps / totalSteps) * 100);

  // Vérifier s'il existe une candidature pour la session active
  const hasApplicationForActiveSession = !!activeSession && myApplications?.some(
    (app) => app.sessionId === activeSession.id
  );

  // Ajoute cette fonction pour passer à l'étape suivante après upload
  const handleDocumentUploadNext = () => {
    if (currentStep === 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Liste des types de documents obligatoires (DIPLOME_SUP optionnel)
  const requiredDocumentTypes = [
    "CNI_RECTO",
    "CNI_VERSO",
    "ACTE_NAISSANCE",
    "DIPLOME_BAC",
    "PHOTO_IDENTITE"
  ];
  const allDocsUploaded = requiredDocumentTypes.every(type =>
    documents?.some(doc => doc.type === type)
  );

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

  if (!hasApplicationForActiveSession && !showWizard) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="mb-4 text-lg font-semibold text-gray-700">Vous n&apos;avez pas encore de candidature pour la session active.</p>
        <Button
          onClick={() => {
            setCreationError(null);
            if (!activeSession || !session?.user?.id) return;
            createApplication(
              {
                sessionId: activeSession.id,
                userId: Number(session.user.id),
                majorId: 1, // à adapter si besoin (par défaut, ou demander à l'utilisateur plus tard)
                stepIds: [1, 2, 3, 4],
              },
              {
                onSuccess: () => setShowWizard(true),
                onError: (err: unknown) => {
                  // Gestion spécifique du code 409 (conflit)
                  const errorMsg = (err as Error)?.message || "Erreur lors de la création de la candidature.";
                  if (errorMsg.includes("409") || errorMsg.includes("already has an application")) {
                    setShowWizard(true);
                    setCreationError("Vous avez déjà une candidature pour la session active. Ouverture du dossier...");
                  } else {
                    setCreationError(errorMsg);
                  }
                },
              }
            );
          }}
          disabled={isCreating}
        >
          {isCreating ? "Création en cours..." : "Nouvelle candidature"}
        </Button>
        {creationError && <p className="mt-2 text-red-600">{creationError}</p>}
      </div>
    );
  }

  if (progressLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
          <p className="text-gray-600">Chargement de votre dossier...</p>
        </div>
      </div>
    )
  }

  // Affichage si toutes les étapes sont validées
  const allStepsReallyValidated =
    allStepsValidated &&
    progress &&
    progress.length === 3 &&
    progress.every((s) => s === StepStatus.VALIDATED);

  if (allStepsReallyValidated) {
    return (
      <div className="w-full max-w-6xl mx-auto space-y-8">
        {progress && <RegistrationProgressComponent progress={progress} currentStep={currentStep} />}
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-600">Inscription validée !</CardTitle>
            <CardDescription>
              Toutes vos étapes ont été validées avec succès. Votre dossier d&apos;inscription est complet.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Prochaines étapes</h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Traitement de votre dossier par l&apos;équipe administrative</li>
                <li>• Entretien de sélection (si requis)</li>
                <li>• Notification de la décision finale</li>
              </ul>
            </div>
            <p className="text-sm text-gray-600">
              Vous recevrez une notification par email pour chaque &apos;étape du processus.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Vérifier s'il y a des étapes rejetées
  const hasRejectedSteps = progress?.some((status) => status === StepStatus.REJECTED);

  // Afficher le wizard si showWizard est true OU si une candidature existe déjà pour la session active
  if (!showWizard && !hasApplicationForActiveSession) return null;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Barre de progression */}
      {progress && (
        <div className="mb-4">
          <Progress value={percent} />
          <div className="text-right text-xs text-gray-500 mt-1">
            {percent}% complété
          </div>
        </div>
      )}
      {/* Mon dossier - Cartes étapes */}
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
      {/* Message d'alerte pour les étapes rejetées */}
      {hasRejectedSteps && (
        <>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-sm text-red-800">
                Une ou plusieurs étapes ont été rejetées. Veuillez les corriger et les soumettre à nouveau.
              </p>
            </div>
          </CardContent>
        </Card>
          <div className="mt-6">
            <SubmitAppealForm />
          </div>
        </>
      )}
      {/* Message si l'étape ne peut pas être modifiée */}
      {!canModifyCurrentStep() && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                Cette étape ne peut plus être modifiée car elle est déjà validée ou votre application a été soumise.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Formulaires des étapes */}
      <div className="min-h-[600px]">
        {currentStep === 1 && (
          <Step1Form
            initialData={(() => {
              const data = getStepData<Step1Data>(step1Data ?? null)
              if (!data) return undefined
              // Adapter idType pour correspondre au type string attendu par Step1FormValues
              let idType = data.idType as string;
              if (idType === "BIRTH_CERTIFICATE") idType = "ACTE_NAISSANCE";
              return {
                ...data,
                firstNames: Array.isArray(data.firstNames)
                  ? data.firstNames.map((fn) => ({ value: fn }))
                  : [],
                idType: idType as 'CNI' | 'PASSPORT' | 'ACTE_NAISSANCE',
              }
            })()}
            onNext={handleNext}
            status={progress ? progress[0] ?? null : null}
          />
        )}
        {currentStep === 2 && (
          <Step2Form
            initialData={getStepData<Step2Data>(step2Data ?? null)}
            onNext={handleNext}
            onPrevious={handlePrevious}
            status={progress ? progress[1] ?? null : null}
          />
        )}
        {currentStep === 3 && (
          <Step3Form
            initialData={getStepData<Step3Data>(step3Data ?? null)}
            onComplete={handleNext}
            onPrevious={handlePrevious}
            status={progress ? progress[2] ?? null : null}
          />
        )}
        {currentStep === 4 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Étape 4 : Upload des documents</h2>
            <DocumentUploadForm onUploadSuccess={handleDocumentUploadNext} />
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={handlePrevious}>Retour</Button>
              {/* Le bouton Suivant reste pour navigation manuelle si besoin */}
              <Button onClick={handleNext}>Suivant</Button>
            </div>
          </div>
        )}
        {currentStep === 5 && (
          <RecapitulatifFinal
            step1Data={getStepData<Step1Data>(step1Data ?? null)}
            step2Data={getStepData<Step2Data>(step2Data ?? null)}
            step3Data={getStepData<Step3Data>(step3Data ?? null)}
            documents={documents}
            majors={majors}
            primaryMajorId={primaryMajorId}
            secondaryMajorId={secondaryMajorId}
            onPrimaryMajorChange={setPrimaryMajorId}
            onSecondaryMajorChange={setSecondaryMajorId}
            onPrevious={handlePrevious}
            onSubmit={() => {
              submitApplication();
            }}
            isSubmitting={isSubmitting}
            canSubmit={!!progress && progress.every((s) => s !== StepStatus.NOT_STARTED) && allDocsUploaded && !!primaryMajorId}
          />
        )}
        {isSuccess && (
          <div className="mt-6 text-green-600 font-bold text-center">Votre dossier a été soumis avec succès !</div>
        )}
        {isError && (
          <div className="mt-6 text-red-600 font-bold text-center">Erreur lors de la soumission du dossier. Veuillez réessayer.</div>
        )}
      </div>
      {/* Affichage du formulaire de recours si une étape est rejetée */}
      {hasRejectedSteps && (
        <div className="mt-6">
          <SubmitAppealForm />
        </div>
      )}
    </div>
  )
}
