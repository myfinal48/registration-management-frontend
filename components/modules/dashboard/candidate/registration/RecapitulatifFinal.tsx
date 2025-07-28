"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {ApplicationSubmissionResponseDTO } from "@/types";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useRegistrationStep, useSubmissionStatus } from "@/hooks/useRegistration";
import { useState } from "react";
import { toast } from "sonner";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import { useMajors } from "@/hooks/useMajors";
import { useSubmitApplication, useMyApplicationBySession } from "@/hooks/useApplication";

interface RecapitulatifFinalProps {
  sessionId?: number;
  onPrevious: () => void;
  canSubmit: boolean;
  applicationId?: number;
}

export function RecapitulatifFinal({sessionId, onPrevious, canSubmit, applicationId }: Readonly<RecapitulatifFinalProps>) {
  const { data: submissionStatus } = useSubmissionStatus();
  // const submitMutation = useSubmitSteps();
  const submitMutation = useSubmitApplication();
    const { data: step1Data } = useRegistrationStep(1);
    const { data: step2Data } = useRegistrationStep(2);
    const { data: step3Data } = useRegistrationStep(3);
    const { data: documents = [] } = useApplicationDocuments(applicationId);
    const { data: majors = [] } = useMajors();
    console.log("applicationId",applicationId);
    console.log("sessionId recap",sessionId);
    console.log( "documents",documents);
    console.log("majors",majors);
    

    const [primaryMajorId, setPrimaryMajorId] = useState<number | undefined>(undefined);
    const [secondaryMajorId, setSecondaryMajorId] = useState<number | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const { data: applicationData, isLoading: isApplicationLoading } = useMyApplicationBySession(sessionId);
  const isSubmittable = applicationData?.applicationStatus === "EN_COURS";
  const [lastResponse, setLastResponse] = useState<ApplicationSubmissionResponseDTO | null>(null);
  const onPrimaryMajorChange = (id: number) => setPrimaryMajorId(id);
  const onSecondaryMajorChange = (id: number | undefined) => setSecondaryMajorId(id);

  // Afficher le récapitulatif même avec des données partielles
  // Le message de chargement n'est plus nécessaire car on peut afficher "Non renseigné" pour les sections manquantes

  const handleSubmit = async () => {
    if (!applicationId) {
      toast.error("ID de candidature manquant.");
      return;
    }
    try {
      if (!primaryMajorId) {
        toast.error("Veuillez sélectionner une filière principale.");
        return;
      }

      console.log('Submitting with primaryMajorId:', primaryMajorId, 'secondaryMajorId:', secondaryMajorId);
      const res = await submitMutation.mutateAsync({ 
        id: applicationId, 
        primaryMajorId: primaryMajorId!, 
        secondaryMajorId: secondaryMajorId 
      });
      setLastResponse(res);
      if (res.readyForSubmission) {
        toast.success(res.message || "Candidature soumise avec succès !");
        setMessage(null);
        setMissing([]);
        setSubmitted(true);
      } else {
        toast.error(res.message || "Impossible de soumettre la candidature.");
        setMessage(res.message ?? "");
        setMissing(res.missing?.flat() ?? []);
      }
    } catch {
      toast.error("Erreur lors de la soumission.");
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
                <li><b>Prénoms :</b> {Array.isArray(step1Data.dataObject.firstNames) ? step1Data.dataObject.firstNames.map(f => typeof f === 'string' ? f : (f as { value: string }).value).join(", ") : ""}</li>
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
  {/* Affichage d'un message d'erreur si un document est manquant/illisible */}
  {message && message.includes('Some files are missing') && (
    <div className="text-red-500 mb-2">{message}</div>
  )}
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
              {(!canSubmit || !primaryMajorId) && (
                <div className="mb-2 text-sm text-red-600 text-right max-w-md">
                  {!primaryMajorId 
                    ? 'Veuillez sélectionner une filière principale pour pouvoir soumettre.'
                    : submissionStatus?.message || 'Veuillez compléter toutes les conditions requises.'
                  }
                </div>
              )}
              <Button onClick={handleSubmit} disabled={!canSubmit || !primaryMajorId || submitMutation.isPending || submitted || !isSubmittable || isApplicationLoading}>
                {isApplicationLoading ? "Chargement..." : submitMutation.isPending ? "Soumission en cours..." : "Soumettre ma candidature"}
              </Button>
              {message && (
                <div className="text-red-500 mt-2">{message}</div>
              )}
              {missing && missing.length > 0 && (
                <ul className="text-red-500 mt-2">
                  {missing.map((item) => (
                    <li key={item}>
                      - {item === "steps"
                        ? "Étapes incomplètes"
                        : item === "documents"
                        ? "Documents manquants"
                        : item === "majors"
                        ? "Vœu non sélectionné"
                        : item}
                    </li>
                  ))}
                </ul>
              )}
              {/* Affichage détaillé des étapes/documents/majors manquants si backend les fournit */}
              {lastResponse && !lastResponse.readyForSubmission && (
                <div className="mt-2 text-sm text-gray-600">
                  {lastResponse.steps && lastResponse.steps.length > 0 && (
                    <div>Étapes : {lastResponse.steps.map(s => s.name).join(", ")}</div>
                  )}
                  {lastResponse.documents && lastResponse.documents.length > 0 && (
                    <div>Documents : {lastResponse.documents.map(d => d.name).join(", ")}</div>
                  )}
                  {lastResponse.majors && lastResponse.majors.length > 0 && (
                    <div>Filières : {lastResponse.majors.map(m => m.name).join(", ")}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 