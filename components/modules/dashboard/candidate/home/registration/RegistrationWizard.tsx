"use client"

import { useState, useEffect } from "react"
import {
  useRegistrationProgress,
  useRegistrationStep,
  useCanModifyStep,
  useAllStepsValidated,
} from "@/hooks/useRegistration"
import { registrationService } from "@/services/registrationService"
import { Step1Form } from "./Step1Form"
import { Step2Form } from "@/components/modules/dashboard/candidate/home/registration/Step2Form"
import { Step3Form } from "@/components/modules/dashboard/candidate/home/registration/Step3Form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StepStatus, type Step1Data, type Step2Data, type Step3Data, type StepRegistration } from "@/types/registration"
import { RegistrationProgressComponent } from "./RegistrationProgress"
import { useSubmitApplication } from "@/hooks/useApplication"
import { toast } from "sonner"
import { AxiosError } from "axios"
import { SubmitAppealForm } from "@/components/modules/dashboard/candidate/home/appeals/SubmitAppealForm"
import { useUserDocuments } from "@/hooks/useDocuments"
import { DocumentUploadForm } from "@/components/modules/dashboard/candidate/home/documents/DocumentUploadForm";
import { DocumentList } from "@/components/modules/dashboard/candidate/home/documents/DocumentList";
import { Step4VoeuxForm } from "@/components/modules/dashboard/candidate/home/registration/Step4VoeuxForm";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Unlock, Lock, GraduationCap, PenSquare, FileText, CheckCircle, AlertCircle, LockKeyhole } from "lucide-react";

export function RegistrationWizard() {
  const [currentStep, setCurrentStep] = useState(1)

  const { data: progress, isLoading: progressLoading } = useRegistrationProgress()
  const { data: step1Data } = useRegistrationStep(1)
  const { data: step2Data } = useRegistrationStep(2)
  const { data: step3Data } = useRegistrationStep(3)
  const { data: allStepsValidated } = useAllStepsValidated()
  const { data: canModifyStep1 } = useCanModifyStep(1)
  const { data: canModifyStep2 } = useCanModifyStep(2)
  const { data: canModifyStep3 } = useCanModifyStep(3)

  const submitApplication = useSubmitApplication()
  const { data: documents } = useUserDocuments();

  // Récupérer les vœux existants du candidat
  const { data: selectedMajors = [] } = useQuery<number[]>({
    queryKey: ["userMajors"],
    queryFn: async () => (await fetch("/api/application/majors").then(res => res.json())),
  });

  // Déterminer l'étape courante basée sur le progrès
  useEffect(() => {
    if (progress && progress.length > 0) {
      // Trouver la première étape non validée ou la dernière étape
      let nextStep = 1

      for (let i = 0; i < progress.length; i++) {
        if (progress[i] === StepStatus.VALIDATED) {
          nextStep = i + 2 // Passer à l'étape suivante
        } else if (progress[i] === StepStatus.IN_PROGRESS || progress[i] === StepStatus.REJECTED) {
          nextStep = i + 1 // Rester sur cette étape
          break
        }
      }

      // S'assurer que l'étape ne dépasse pas 5 (ajout étape voeux + documents)
      nextStep = Math.min(nextStep, 5)
      setCurrentStep(nextStep)
    }
  }, [progress])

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
      case 4:
        return true // Les vœux sont toujours modifiables tant que le dossier n'est pas validé
      case 5:
        return true // Les documents sont toujours modifiables tant que le dossier n'est pas validé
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
  if (allStepsValidated) {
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
              Vous recevrez une notification par email pour chaque étape du processus.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Vérifier s'il y a des étapes rejetées
  const hasRejectedSteps = progress?.some((status) => status === StepStatus.REJECTED)

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Mon dossier - Cartes étapes */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">Mon dossier</h2>
        <div className="flex gap-6">
          {/* Carte État civil */}
          <div className={`flex-1 rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 1 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="text-blue-600" />
                <span className="font-semibold">État civil</span>
              </div>
              {progress && progress[0] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 1 || isStepAccessible(1) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Complétez vos informations d&apos;état civil</div>
          </div>
          {/* Carte Scolarité */}
          <div className={`flex-1 rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 2 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="text-blue-600" />
                <span className="font-semibold">Scolarité</span>
              </div>
              {progress && progress[1] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 2 || isStepAccessible(2) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Complétez vos informations de scolarité</div>
          </div>
          {/* Carte Vœux */}
          <div className={`flex-1 rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 4 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <PenSquare className="text-blue-600" />
                <span className="font-semibold">Vœux</span>
              </div>
              {progress && progress[2] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 4 || isStepAccessible(3) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Faites vos vœux et faites vos jeux</div>
          </div>
          {/* Carte Documents */}
          <div className={`flex-1 rounded-xl p-5 bg-white shadow-sm border transition-all flex flex-col justify-between ${currentStep === 5 ? "ring-2 ring-blue-500" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText className="text-blue-600" />
                <span className="font-semibold">Documents</span>
              </div>
              {progress && progress[3] === StepStatus.VALIDATED ? (
                <LockKeyhole className="text-green-500 fill-green-500" />
              ) : currentStep === 5 || isStepAccessible(4) ? (
                <Unlock className="text-green-500" />
              ) : (
                <Lock className="text-gray-400" />
              )}
            </div>
            <div className="text-sm text-gray-600">Téléverser vos pièces justificatives</div>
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
              const allowedIdTypes = ["CNI", "PASSPORT", "ACTE_NAISSANCE"] as const;
              type AllowedIdType = typeof allowedIdTypes[number];
              const idTypeStr = typeof data.idType === "string" ? data.idType : String(data.idType);
              return {
                ...data,
                firstNames: Array.isArray(data.firstNames)
                  ? data.firstNames.map((fn) => ({ value: fn }))
                  : [],
                idType: allowedIdTypes.includes(idTypeStr as AllowedIdType)
                  ? (idTypeStr as AllowedIdType)
                  : undefined,
              };
            })()}
            onNext={handleNext}
            canModify={canModifyCurrentStep()}
          />
        )}

        {currentStep === 2 && (
          <Step2Form
            initialData={getStepData<Step2Data>(step2Data ?? null)}
            onNext={handleNext}
            onPrevious={handlePrevious}
            isUpdate={!!step2Data}
            canModify={canModifyCurrentStep()}
            status={progress ? progress[1] : null}
          />
        )}

        {currentStep === 3 && (
          <Step3Form
            initialData={getStepData<Step3Data>(step3Data ?? null)}
            onComplete={handleNext}
            onPrevious={handlePrevious}
            isUpdate={!!step3Data}
            canModify={canModifyCurrentStep()}
            status={progress ? progress[2] : null}
          />
        )}

        {currentStep === 4 && (
          <Step4VoeuxForm
            initialMajors={selectedMajors}
            onNext={async (majors) => {
              await fetch("/api/application/majors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ majorIds: majors }),
              });
              handleNext();
            }}
          />
        )}

        {currentStep === 5 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Dépôt des dossiers</CardTitle>
                <CardDescription>Merci de déposer tous les documents demandés pour finaliser votre inscription.</CardDescription>
              </CardHeader>
              <CardContent>
                <h4 className="font-medium mb-2">Mes documents</h4>
                <div className="mb-4 space-y-4">
                  <DocumentUploadForm />
                  <DocumentList />
                </div>
                {/* Bouton de soumission visible seulement si tous les documents sont validés */}
                <div className="flex justify-end mt-6">
                  <Button
                    onClick={() => {
                      submitApplication.mutate(undefined, {
                        onSuccess: (msg) => toast.success(msg || "Candidature soumise avec succès !"),
                        onError: (err: unknown) => {
                          const error = err as AxiosError<{ message?: string }>;
                          toast.error(error.response?.data?.message ?? error.message ?? "Erreur lors de la soumission")
                        }
                      })
                    }}
                    disabled={!documents || !documents.length || !documents.every(d => d.status === "APPROVED") || submitApplication.isPending}
                  >
                    {submitApplication.isPending ? "Soumission..." : "Soumettre ma candidature"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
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
