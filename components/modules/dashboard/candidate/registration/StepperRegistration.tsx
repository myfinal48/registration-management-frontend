import { Step1Form } from "./Step1Form";
import { Step2Form } from "@/components/modules/dashboard/candidate/registration/Step2Form";
import { Step3Form } from "./Step3Form";
import { RecapitulatifFinal } from "./RecapitulatifFinal";
import { LockKeyhole, Unlock, Lock, Calendar, FileText, GraduationCap } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { DocumentUploadForm } from "@/components/modules/dashboard/candidate/documents";
import { Button } from "@/components/ui/button";
import { useStepperRegistration } from "@/hooks/useStepperRegistration";

import { StepStatus } from "@/types";

export function StepperRegistration({ sessionId, applicationId }: Readonly<{ sessionId: number, applicationId?: number }>) {
  const {
    currentStep,
    setCurrentStep,
    handleNext,
    handlePrevious,
    percent,
    canSubmit,
    saveStep4,
    progressArray,
    isStepAccessible
  } = useStepperRegistration();



  const renderStepStatusIcon = (stepNumber: number) => {
    const stepIndex = stepNumber - 1;
    if (progressArray && progressArray[stepIndex] === StepStatus.VALIDATED) {
      return <LockKeyhole className="text-green-500 fill-green-500" />;
    }
    if (currentStep === stepNumber || isStepAccessible(stepNumber)) {
      return <Unlock className="text-green-500" />;
    }
    return <Lock className="text-gray-400" />;
  };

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
            {renderStepStatusIcon(1)}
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
            {renderStepStatusIcon(2)}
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
            {renderStepStatusIcon(3)}
          </div>
          <div className="text-sm text-gray-600">École précédente, niveau d&apos;éducation, diplôme</div>
        </div>
      </div>
    </div>
    {/* Formulaire de l'étape courante */}
    <div className="min-h-[600px]">
      {currentStep === 1 && <Step1Form onNext={handleNext} status={progressArray?.[0]} />}
      {currentStep === 2 && <Step2Form onNext={handleNext} onPrevious={handlePrevious} status={progressArray?.[1]} />}
      {currentStep === 3 && <Step3Form onComplete={handleNext} onPrevious={handlePrevious} status={progressArray?.[2]} />}
      {currentStep === 4 && (
        <>
          <DocumentUploadForm />
          <div className="flex justify-between mt-6">
            <Button variant="secondary" onClick={() => setCurrentStep(3)}>
              Retour
            </Button>
            <Button 
            variant={'outline'}
              onClick={handleNext} 
              disabled={saveStep4.isPending}
            >
              {saveStep4.isPending ? "Enregistrement..." : "Suivant"}
            </Button>
          </div>
        </>
      )}
      {currentStep === 5 && (
        <RecapitulatifFinal
          sessionId={sessionId}
          onPrevious={handlePrevious}
          canSubmit={canSubmit}
          applicationId={applicationId}
        />
      )}
    </div>
  </div>
  );
}