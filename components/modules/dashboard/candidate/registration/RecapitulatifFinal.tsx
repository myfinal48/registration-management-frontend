"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {ApplicationSubmissionResponseDTO } from "@/types";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useRegistrationStep, useSubmissionStatus } from "@/hooks/useRegistration";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import { useMajors } from "@/hooks/useMajors";
import { useSubmitApplication, useMyApplicationBySession } from "@/hooks/useApplication";

interface RecapitulatifFinalProps {
  sessionId?: number;
  onPrevious: () => void;
  applicationId?: number;
}

export function RecapitulatifFinal({sessionId, onPrevious, applicationId }: Readonly<RecapitulatifFinalProps>) {
  const { data: submissionStatus } = useSubmissionStatus();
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
      setPrimaryMajorId(applicationData.primaryMajorId || undefined);
      setSecondaryMajorId(applicationData.secondaryMajorId || undefined);
    }
  }, [applicationData]);

  // Logique de soumission centralisée
  const isApplicationStatusReadyForSubmission = applicationData?.applicationStatus === "EN_COURS";
  const isSubmitting = submitMutation.isPending || isApplicationLoading;
  const isSubmissionDisabled = !isApplicationStatusReadyForSubmission || !primaryMajorId || isSubmitting || isAlreadySubmitted;

  // Formatage des prénoms cohérent
  const formatFirstNames = (firstNames: any): string => {
    if (!Array.isArray(firstNames)) return "";
    return firstNames.map(name => typeof name === 'string' ? name : name.value).join(", ");
  };

  const onPrimaryMajorChange = (id: number) => setPrimaryMajorId(id);
  const onSecondaryMajorChange = (id: number | undefined) => setSecondaryMajorId(id);

  // Vérifier si la candidature est soumise via le statut
  const isAlreadySubmitted = applicationData?.applicationStatus === "SOUMIS" || applicationData?.applicationStatus === "EN_ATTENTE_VALIDATION";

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
    } catch (error: any) {
      console.error('Erreur lors de la soumission:', error);
      const errorMessage = error?.response?.data?.message || error?.message || "Erreur lors de la soumission.";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Aperçu de votre dossier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="font-semibold mb-1">Informations personnelles</div>
            {step1Data ? (
              <ul className="text-sm text-gray-700">
                <li><b>Nom :</b> {step1Data.dataObject.lastName}</li>
                <li><b>Prénoms :</b> {formatFirstNames(step1Data.dataObject.firstNames)}</li>
                <li><b>Genre :</b> {step1Data.dataObject.gender}</li>
                <li><b>Date de naissance :</b> {step1Data.dataObject.birthDate}</li>
                <li><b>Nationalité :</b> {step1Data.dataObject.nationality}</li>
                <li><b>Type de pièce :</b> {step1Data.dataObject.idType}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Coordonnées</div>
            {step2Data ? (
              <ul className="text-sm text-gray-700">
                <li><b>Téléphone :</b> {step2Data.dataObject.phone}</li>
                <li><b>Email :</b> {step2Data.dataObject.email}</li>
                <li><b>Adresse :</b> {step2Data.dataObject.address}</li>
                <li><b>Pays :</b> {step2Data.dataObject.country}</li>
                <li><b>Ville :</b> {step2Data.dataObject.city}</li>
                <li><b>Quartier :</b> {step2Data.dataObject.district}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Parcours scolaire</div>
            {step3Data ? (
              <ul className="text-sm text-gray-700">
                <li><b>École précédente :</b> {step3Data.dataObject.previousSchool}</li>
                <li><b>Niveau d&apos;éducation :</b> {step3Data.dataObject.educationLevel}</li>
                <li><b>Année d&apos;obtention :</b> {step3Data.dataObject.graduationYear}</li>
                <li><b>Mention :</b> {step3Data.dataObject.honors}</li>
                <li><b>Pays du diplôme :</b> {step3Data.dataObject.diplomaCountry}</li>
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