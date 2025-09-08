import { Step1Form } from "./Step1Form";
import { Step2Form } from "@/components/modules/dashboard/candidate/registration/Step2Form";
import { Step3Form } from "./Step3Form";
import { RecapitulatifFinal } from "./RecapitulatifFinal";
import { LockKeyhole, Unlock, Lock, Calendar, FileText, GraduationCap, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { DocumentUploadForm } from "@/components/modules/dashboard/candidate/documents";
import { Button } from "@/components/ui/button";
import { useStepperRegistration } from "@/hooks/useStepperRegistration";
import { StepStatus } from "@/types";
import { useRegistrationStep } from "@/hooks/useRegistration";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StepperRegistrationProps {
  sessionId: number;
  applicationId?: number;
}

interface StepInfo {
  number: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepInfo[] = [
  {
    number: 1,
    title: "Informations personnelles",
    description: "Nom, prénom, genre, date de naissance, nationalité",
    icon: Calendar
  },
  {
    number: 2,
    title: "Coordonnées",
    description: "Téléphone, email, adresse",
    icon: FileText
  },
  {
    number: 3,
    title: "Formation",
    description: "École précédente, niveau d'éducation, diplôme",
    icon: GraduationCap
  }
];

export function StepperRegistration({ sessionId, applicationId }: Readonly<StepperRegistrationProps>) {
  const {
    currentStep,
    setCurrentStep,
    handleNext,
    handlePrevious,
    percent,
    completeStep4,
    progressArray,
    isStepAccessible
  } = useStepperRegistration();

  // Get step data to access validation comments
  const { data: step1Data } = useRegistrationStep(1);
  const { data: step2Data } = useRegistrationStep(2);
  const { data: step3Data } = useRegistrationStep(3);

  const getStepData = (stepNumber: number) => {
    switch (stepNumber) {
      case 1: return step1Data;
      case 2: return step2Data;
      case 3: return step3Data;
      default: return null;
    }
  };



  const getStepStatus = (stepNumber: number) => {
    const stepIndex = stepNumber - 1;
    if (progressArray && progressArray[stepIndex] === StepStatus.VALIDATED) {
      return { icon: LockKeyhole, className: "text-green-500 fill-green-500", label: "Complétée" };
    }
    if (progressArray && progressArray[stepIndex] === StepStatus.REJECTED) {
      return { icon: XCircle, className: "text-red-500 fill-red-500", label: "Refusée" };
    }
    if (progressArray && progressArray[stepIndex] === StepStatus.IN_PROGRESS) {
      return { icon: Unlock, className: "text-orange-500", label: "En cours" };
    }
    if (currentStep === stepNumber) {
      return { icon: Unlock, className: "text-blue-500", label: "En cours" };
    }
    if (isStepAccessible(stepNumber)) {
      return { icon: Unlock, className: "text-green-500", label: "Accessible" };
    }
    return { icon: Lock, className: "text-gray-400", label: "Verrouillée" };
  };

  const renderStepStatusIcon = (stepNumber: number) => {
    const { icon: Icon, className, label } = getStepStatus(stepNumber);
    return <Icon className={className} aria-label={label} />;
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4 md:space-y-8" role="main">
      {/* Barre de progression */}
      <div className="mb-4">
        <div className="mb-2">
          <span className="sr-only">Progrès de l&apos;inscription</span>
          <Progress value={percent} aria-label={`Progrès: ${percent}% complété`} />
        </div>
        <div className="text-right text-xs text-muted-foreground">
          {percent}% complété
        </div>
      </div>
      {/* Navigation des étapes */}
      <nav role="navigation" aria-label="Étapes d'inscription" className="mb-4 md:mb-8">
        <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Mon dossier</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isCurrentStep = currentStep === step.number;
            
            const stepStatus = progressArray?.[step.number - 1];
            const isRejected = stepStatus === StepStatus.REJECTED;
            const isClickable = isStepAccessible(step.number);
            
            return (
              <div
                key={step.number}
                className={`rounded-xl p-4 md:p-5 bg-card shadow-sm border transition-all flex flex-col justify-between ${
                  isCurrentStep ? "ring-2 ring-blue-500" : ""
                } ${isRejected ? "border-red-300 bg-red-25" : ""} ${
                  isClickable ? "cursor-pointer hover:shadow-md" : "opacity-60"
                }`}
                aria-current={isCurrentStep ? "step" : undefined}
                role="tab"
                aria-selected={isCurrentStep}
                onClick={() => {
                  if (isClickable && step.number !== currentStep) {
                    setCurrentStep(step.number);
                  }
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="text-primary w-5 h-5" aria-hidden="true" />
                    <span className="font-semibold text-sm md:text-base">{step.title}</span>
                  </div>
                  {renderStepStatusIcon(step.number)}
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">{step.description}</div>
                {progressArray && progressArray[step.number - 1] === StepStatus.REJECTED && (
                  <Alert className="mt-3 border-red-200 bg-red-50">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-700 text-xs">
                      <strong>Étape refusée:</strong> {getStepData(step.number)?.validationComment || "Aucune raison spécifiée"}
                      <br />
                      <span className="text-red-600 font-medium">Cliquez pour modifier et corriger</span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            );
          })}
        </div>
      </nav>
      {/* Formulaire de l'étape courante */}
      <div className="min-h-[400px] md:min-h-[500px] lg:min-h-[600px]">
        {currentStep === 1 && (
          <Step1Form 
            onNext={handleNext} 
            status={progressArray?.[0]} 
          />
        )}
        {currentStep === 2 && (
          <Step2Form 
            onNext={handleNext} 
            onPrevious={handlePrevious} 
            status={progressArray?.[1]} 
          />
        )}
        {currentStep === 3 && (
          <Step3Form 
            onComplete={handleNext} 
            onPrevious={handlePrevious} 
            status={progressArray?.[2]} 
          />
        )}
        {currentStep === 4 && (
          <div className="space-y-6">
            <DocumentUploadForm applicationId={applicationId} />
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <Button 
                variant="secondary" 
                onClick={() => setCurrentStep(3)}
                disabled={completeStep4.isPending}
              >
                Retour
              </Button>
              <Button 
                onClick={handleNext} 
                disabled={completeStep4.isPending}
              >
                {completeStep4.isPending ? "Complétion..." : "Suivant"}
              </Button>
            </div>
          </div>
        )}
        {currentStep === 5 && (
          <RecapitulatifFinal
            sessionId={sessionId}
            onPrevious={handlePrevious}
            applicationId={applicationId}
          />
        )}
      </div>
    </div>
  );
}