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
import { CheckCircle, AlertCircle } from "lucide-react"
import { StepStatus, type Step1Data, type Step2Data, type Step3Data, type StepRegistration } from "@/types/registration"
import { RegistrationProgressComponent } from "./RegistrationProgress"
import { useSubmitApplication } from "@/hooks/useApplication"
import { toast } from "sonner"
import { AxiosError } from "axios"
import { SubmitAppealForm } from "@/components/modules/dashboard/candidate/home/appeals/SubmitAppealForm"
import { RecapitulatifFinal } from "@/components/modules/dashboard/candidate/home/registration/RecapitulatifFinal"
import { useUserDocuments } from "@/hooks/useDocuments"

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

      // S'assurer que l'étape ne dépasse pas 4 (ajout étape documents)
      nextStep = Math.min(nextStep, 4)
      setCurrentStep(nextStep)
    }
  }, [progress])

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleStepClick = (stepNumber: number) => {
    // Permettre de naviguer vers une étape seulement si elle peut être modifiée
    // ou si l'étape précédente est validée
    if (
      stepNumber === 1 ||
      (stepNumber === 2 && progress && progress[0] === StepStatus.VALIDATED) ||
      (stepNumber === 3 && progress && progress[1] === StepStatus.VALIDATED) ||
      (stepNumber === 4 && progress && progress[2] === StepStatus.VALIDATED)
    ) {
      setCurrentStep(stepNumber)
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
        return true // Les documents sont toujours modifiables tant que le dossier n'est pas validé
      default:
        return false
    }
  }

  const getStepStatus = (stepNumber: number): StepStatus | null => {
    if (!progress || progress.length < stepNumber) return null
    return progress[stepNumber - 1]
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
      {/* Barre de progression */}
      {progress && <RegistrationProgressComponent progress={progress} currentStep={currentStep} />}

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

      {/* Navigation entre les étapes */}
      <div className="flex justify-center space-x-4">
        {[1, 2, 3, 4].map((stepNumber) => {
          const canNavigate =
            stepNumber === 1 ||
            (stepNumber === 2 && progress && progress[0] === StepStatus.VALIDATED) ||
            (stepNumber === 3 && progress && progress[1] === StepStatus.VALIDATED) ||
            (stepNumber === 4 && progress && progress[2] === StepStatus.VALIDATED)

          return (
            <Button
              key={stepNumber}
              variant={currentStep === stepNumber ? "default" : "outline"}
              size="sm"
              onClick={() => handleStepClick(stepNumber)}
              disabled={!canNavigate}
            >
              {stepNumber === 1 && "Informations personnelles"}
              {stepNumber === 2 && "Coordonnées"}
              {stepNumber === 3 && "Parcours scolaire"}
              {stepNumber === 4 && "Aperçu & finalisation"}
            </Button>
          )
        })}
      </div>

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
            initialData={getStepData<Step1Data>(step1Data ?? null)}
            onNext={handleNext}
            isUpdate={!!step1Data}
            canModify={canModifyCurrentStep()}
            status={getStepStatus(1)}
          />
        )}

        {currentStep === 2 && (
          <Step2Form
            initialData={getStepData<Step2Data>(step2Data ?? null)}
            onNext={handleNext}
            onPrevious={handlePrevious}
            isUpdate={!!step2Data}
            canModify={canModifyCurrentStep()}
            status={getStepStatus(2)}
          />
        )}

        {currentStep === 3 && (
          <Step3Form
            initialData={getStepData<Step3Data>(step3Data ?? null)}
            onComplete={handleNext}
            onPrevious={handlePrevious}
            isUpdate={!!step3Data}
            canModify={canModifyCurrentStep()}
            status={getStepStatus(3)}
          />
        )}

        {currentStep === 4 && (
          <RecapitulatifFinal
            step1Data={getStepData<Step1Data>(step1Data ?? null)}
            step2Data={getStepData<Step2Data>(step2Data ?? null)}
            step3Data={getStepData<Step3Data>(step3Data ?? null)}
            documents={documents}
            onPrevious={handlePrevious}
            onSubmit={() => {
              submitApplication.mutate(undefined, {
                onSuccess: (msg) => toast.success(msg || "Candidature soumise avec succès !"),
                onError: (err: unknown) => {
                  const error = err as AxiosError<{ message?: string }>;
                  toast.error(error.response?.data?.message ?? error.message ?? "Erreur lors de la soumission")
                }
              })
            }}
            isSubmitting={submitApplication.isPending}
            canSubmit={!!allStepsValidated && !!documents && documents.every(d => d.status === "APPROVED")}
          />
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
