"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {ApplicationSubmissionResponseDTO } from "@/types";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useRegistrationStep } from "@/hooks/useRegistration";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import { useMajors } from "@/hooks/useMajors";
import { useSubmitApplication, useMyApplicationBySession } from "@/hooks/useApplication";
import type { Step1Data, Step2Data, Step3Data } from "@/types/registration";

interface RecapitulatifFinalProps {
  sessionId?: number;
  onPrevious: () => void;
  applicationId?: number;
}

export function RecapitulatifFinal({sessionId, onPrevious, applicationId }: Readonly<RecapitulatifFinalProps>) {
  // const { data: submissionStatus } = useSubmissionStatus(); // plus utilisé
  const submitMutation = useSubmitApplication();
  const { data: step1Data } = useRegistrationStep(1);
  const { data: step2Data } = useRegistrationStep(2);
  const { data: step3Data } = useRegistrationStep(3);
  const { data: documents = [] } = useApplicationDocuments(applicationId);
  const { data: majors = [] } = useMajors();
  const { data: applicationData, isLoading: isApplicationLoading } = useMyApplicationBySession(sessionId);

  const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>(undefined);
  const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>(undefined);
  const [lastResponse, setLastResponse] = useState<ApplicationSubmissionResponseDTO | null>(null);

  // Initialiser les filières depuis applicationData
  useEffect(() => {
    if (applicationData) {
      // Typage explicite pour extraire les IDs
      const { primaryMajorId, secondaryMajorId } = applicationData as { primaryMajorId?: number; secondaryMajorId?: number };
      setPrimaryMajorId(primaryMajorId || undefined);
      setSecondaryMajorId(secondaryMajorId || undefined);
    }
  }, [applicationData]);

  // Vérifier si la candidature est soumise via le statut
  const isAlreadySubmitted = applicationData?.applicationStatus === "SOUMIS" || applicationData?.applicationStatus === "EN_ATTENTE_VALIDATION";

  // Logique de soumission centralisée
  const isApplicationStatusReadyForSubmission = applicationData?.applicationStatus === "EN_COURS";
  const isSubmitting = submitMutation.isPending || isApplicationLoading;
  const isSubmissionDisabled = !isApplicationStatusReadyForSubmission || !primaryMajorId || isSubmitting || isAlreadySubmitted;

  // Formatage des prénoms cohérent
  const formatFirstNames = (firstNames: unknown): string => {
    if (!Array.isArray(firstNames)) return "";
    return firstNames.map((name: unknown) => typeof name === 'string' ? name : (name as { value: string }).value).join(", ");
  };

  const onPrimaryMajorChange = (id: number) => setPrimaryMajorId(id);
  const onSecondaryMajorChange = (id: number | undefined) => setSecondaryMajorId(id);

  const handleSubmit = async () => {
    if (!applicationId) {
      toast.error("ID de candidature manquant.");
      return;
    }
    
    if (!primaryMajorId) {
      toast.error("Veuillez sélectionner une filière principale.");
      return;
    }

    try {
      const res = await submitMutation.mutateAsync({ 
        id: applicationId, 
        primaryMajorId, 
        secondaryMajorId 
      });
      
      setLastResponse(res);
      
      if (res.readyForSubmission) {
        toast.success(res.message || "Candidature soumise avec succès !");
      } else {
        toast.error(res.message || "Impossible de soumettre la candidature.");
      }
    } catch (error: unknown) {
      console.error('Erreur lors de la soumission:', error);
      const errorMessage = extractErrorMessage(error);
      toast.error(errorMessage);
    }
  };

  // Helper pour extraire le message d'erreur de manière type-safe
  function extractErrorMessage(error: unknown): string {
    if (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as { response?: unknown }).response === "object" &&
      (error as { response?: { data?: { message?: string } } }).response?.data?.message
    ) {
      return (error as { response: { data: { message: string } } }).response.data.message;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof (error as { message?: unknown }).message === "string"
    ) {
      return (error as { message: string }).message;
    }
    return "Erreur lors de la soumission.";
  }

  // Cast typé pour éviter l'erreur ReactNode
  const step1 = step1Data?.dataObject as Step1Data | undefined;
  const step2 = step2Data?.dataObject as Step2Data | undefined;
  const step3 = step3Data?.dataObject as Step3Data | undefined;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Aperçu de votre dossier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="font-semibold mb-1">Informations personnelles</div>
            {step1 ? (
              <ul className="text-sm text-gray-700">
                <li><b>Nom :</b> {step1.lastName}</li>
                <li><b>Prénoms :</b> {formatFirstNames(step1.firstNames)}</li>
                <li><b>Genre :</b> {step1.gender}</li>
                <li><b>Date de naissance :</b> {step1.birthDate}</li>
                <li><b>Nationalité :</b> {step1.nationality}</li>
                <li><b>Type de pièce :</b> {step1.idType}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Coordonnées</div>
            {step2 ? (
              <ul className="text-sm text-gray-700">
                <li><b>Téléphone :</b> {step2.phone}</li>
                <li><b>Email :</b> {step2.email}</li>
                <li><b>Adresse :</b> {step2.address}</li>
                <li><b>Pays :</b> {step2.country}</li>
                <li><b>Ville :</b> {step2.city}</li>
                <li><b>Quartier :</b> {step2.district}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Parcours scolaire</div>
            {step3 ? (
              <ul className="text-sm text-gray-700">
                <li><b>École précédente :</b> {step3.previousSchool}</li>
                <li><b>Niveau d&apos;éducation :</b> {step3.educationLevel}</li>
                <li><b>Année d&apos;obtention :</b> {step3.graduationYear}</li>
                <li><b>Mention :</b> {step3.honors}</li>
                <li><b>Pays du diplôme :</b> {step3.diplomaCountry}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
  <div className="font-semibold mb-1">Documents</div>
  <div className="grid gap-1">
    {documents && documents.length > 0 ? (
      documents.map((doc) => (
        <div key={doc.id} className="">
          <div className="mb-2">
          <span className="w-full text-center text-xs mr-2">
              {doc.status === "NOT_UPLOADED" || !doc.fileName ? "Non déposé" : doc.fileName}
            </span>
            <Badge variant={doc.status === "VALIDATED" ? "default" : doc.status === "REJECTED" ? "destructive" : "outline"}>{
              doc.status === "VALIDATED"
                ? "Validé"
                : doc.status === "REJECTED"
                ? "Rejeté"
                : doc.status === "PENDING"
                ? "En attente"
                : doc.status || "Non déposé"
            }</Badge>

          </div>

        </div>
      ))
    ) : (
      <div className="text-gray-400 col-span-3">Aucun document déposé</div>
    )}
  </div>
</div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Choix des filières</div>
            <div className="flex flex-col gap-4">
              <div>
                <label htmlFor="primary-major" className="block font-medium mb-1">Filière principale *</label>
                <Select
                  value={primaryMajorId !== undefined ? String(primaryMajorId) : ""}
                  onValueChange={val => onPrimaryMajorChange(Number(val))}
                  required
                >
                  <SelectTrigger id="primary-major" className="w-full">
                    <SelectValue placeholder="Sélectionner une filière principale" />
                  </SelectTrigger>
                  <SelectContent>
                    {majors.map((major) => (
                      <SelectItem key={major.id} value={String(major.id)}>{major.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="secondary-major" className="block font-medium mb-1">Filière secondaire (optionnelle)</label>
                <Select
                  value={secondaryMajorId !== undefined ? String(secondaryMajorId) : "none"}
                  onValueChange={val => onSecondaryMajorChange(val === "none" ? undefined : Number(val))}
                >
                  <SelectTrigger id="secondary-major" className="w-full">
                    <SelectValue placeholder="Aucune" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune</SelectItem>
                    {majors.map((major) => (
                      <SelectItem key={major.id} value={String(major.id)}>{major.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-6 flex-col sm:flex-row gap-4">
            <Button variant="outline" onClick={onPrevious} type="button">Retour</Button>
            <div className="flex flex-col items-end w-full sm:w-auto">
              {isSubmissionDisabled && !isAlreadySubmitted && (
                <div className="mb-2 text-sm text-red-600 text-right max-w-md">
                  {!primaryMajorId 
                    ? 'Veuillez sélectionner une filière principale pour pouvoir soumettre.'
                    : !isApplicationStatusReadyForSubmission
                    ? 'La candidature n\'est pas dans un état permettant la soumission.'
                    : 'Veuillez compléter toutes les conditions requises.'
                  }
                </div>
              )}
              {isAlreadySubmitted && (
                <div className="mb-2 text-sm text-green-600 text-right max-w-md">
                  Candidature déjà soumise avec succès !
                </div>
              )}
              <Button onClick={handleSubmit} disabled={isSubmissionDisabled}>
                {isAlreadySubmitted 
                  ? "Candidature soumise" 
                  : isSubmitting 
                  ? "Soumission en cours..." 
                  : "Soumettre ma candidature"
                }
              </Button>
              {/* Messages d'erreur centralisés */}
              {lastResponse && !lastResponse.readyForSubmission && (
                <div className="mt-2 text-sm">
                  {lastResponse.message && (
                    <div className="text-red-500 mb-2">{lastResponse.message}</div>
                  )}
                  <div className="text-gray-600">
                    {lastResponse.steps && lastResponse.steps.length > 0 && (
                      <div>Étapes manquantes : {lastResponse.steps.map(s => s.name).join(", ")}</div>
                    )}
                    {lastResponse.documents && lastResponse.documents.length > 0 && (
                      <div>Documents manquants : {lastResponse.documents.map(d => d.name).join(", ")}</div>
                    )}
                    {lastResponse.majors && lastResponse.majors.length > 0 && (
                      <div>Filières requises : {lastResponse.majors.map(m => m.name).join(", ")}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 