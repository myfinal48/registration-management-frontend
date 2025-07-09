"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, XCircle, Circle } from "lucide-react"
import { StepStatus, RegistrationProgress } from "@/types/registration"

interface RegistrationProgressProps {
  progress: RegistrationProgress
  currentStep: number
}

export function RegistrationProgressComponent({ progress, currentStep }: Readonly<RegistrationProgressProps>) {
  const steps = [
    { number: 1, title: "Informations personnelles", description: "Vos données de base" },
    { number: 2, title: "Coordonnées", description: "Téléphone, email, adresse..." },
    { number: 3, title: "Parcours scolaire", description: "Votre cursus académique" },
    { number: 4, title: "Vœux (choix des filières)", description: "Votre choix des filières" },
    { number: 5, title: "Dépôt des dossiers", description: "Déposez vos pièces justificatives" },
  ]

  const getStepStatus = (stepIndex: number): StepStatus | null => {
    return progress[stepIndex] ?? null
  }

  const getStepIcon = (stepNumber: number) => {
    const status = getStepStatus(stepNumber - 1)

    switch (status) {
      case StepStatus.VALIDATED:
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case StepStatus.IN_PROGRESS:
        return <Clock className="h-5 w-5 text-blue-600" />
      case StepStatus.REJECTED:
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const getStepBadge = (stepNumber: number) => {
    const status = getStepStatus(stepNumber - 1)

    switch (status) {
      case StepStatus.VALIDATED:
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
            Validée
          </Badge>
        )
      case StepStatus.IN_PROGRESS:
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
            En cours
          </Badge>
        )
      case StepStatus.REJECTED:
        return <Badge variant="destructive">Rejetée</Badge>
      default:
        return <Badge variant="outline">Non commencée</Badge>
    }
  }

  const getStepColor = (stepNumber: number) => {
    const status = getStepStatus(stepNumber - 1)

    if (stepNumber === currentStep) {
      return "border-blue-500 bg-blue-50"
    }

    switch (status) {
      case StepStatus.VALIDATED:
        return "border-green-500 bg-green-50"
      case StepStatus.REJECTED:
        return "border-red-500 bg-red-50"
      case StepStatus.IN_PROGRESS:
        return "border-blue-500 bg-blue-50"
      default:
        return "border-gray-200 bg-gray-50"
    }
  }

  // Calculer le progrès global
  const completedSteps = progress.filter((status: StepStatus) => status === StepStatus.VALIDATED).length
  const totalSteps = 3
  const progressPercentage = (completedSteps / totalSteps) * 100

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Barre de progression globale */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Progrès de l&apos;inscription</h3>
              <span className="text-sm text-gray-600">
                {completedSteps}/{totalSteps} étapes validées
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Étapes détaillées */}
          <div className="space-y-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className={`flex items-center space-x-4 p-4 rounded-lg border-2 transition-all ${getStepColor(step.number)}`}
              >
                {/* Icône de l'étape */}
                <div className="flex-shrink-0">{getStepIcon(step.number)}</div>

                {/* Contenu de l'étape */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">
                        Étape {step.number}: {step.title}
                      </h4>
                      <p className="text-sm text-gray-600">{step.description}</p>
                    </div>
                    {getStepBadge(step.number)}
                  </div>
                </div>

                {/* Indicateur d'étape courante */}
                {step.number === currentStep && (
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Messages d'état */}
          {progress.some((status: StepStatus) => status === StepStatus.REJECTED) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <XCircle className="h-5 w-5 text-red-600" />
                <p className="text-sm text-red-800">
                  Une ou plusieurs étapes ont été rejetées. Veuillez les corriger et les soumettre à nouveau.
                </p>
              </div>
            </div>
          )}

          {completedSteps === totalSteps && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <p className="text-sm text-green-800">
                  Toutes les étapes ont été validées ! Votre dossier d&apos;inscription est complet.
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
