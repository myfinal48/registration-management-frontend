import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Step1Data, Step2Data, Step3Data, Major, ApplicationSubmissionResponseDTO } from "@/types";
import type { UploadedDocument } from "@/types/document";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useSubmissionStatus } from "@/hooks/useRegistration";
import { useSubmitApplication } from "@/hooks/useRegistration";
import { useState } from "react";
import { toast } from "sonner";

interface RecapitulatifFinalProps {
  step1Data?: Step1Data;
  step2Data?: Step2Data;
  step3Data?: Step3Data;
  documents?: UploadedDocument[];
  majors: Major[];
  primaryMajorId: number | undefined;
  secondaryMajorId: number | undefined;
  onPrimaryMajorChange: (id: number) => void;
  onSecondaryMajorChange: (id: number | undefined) => void;
  onPrevious: () => void;
  canSubmit: boolean;
}

export function RecapitulatifFinal({ step1Data, step2Data, step3Data, documents, majors, primaryMajorId, secondaryMajorId, onPrimaryMajorChange, onSecondaryMajorChange, onPrevious, canSubmit }: Readonly<RecapitulatifFinalProps>) {
  const { data: submissionStatus } = useSubmissionStatus();
  const { submit, loading } = useSubmitApplication();
  const [message, setMessage] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [lastResponse, setLastResponse] = useState<ApplicationSubmissionResponseDTO | null>(null);

  const handleSubmit = async () => {
    try {
      const res = await submit() as ApplicationSubmissionResponseDTO;
      setLastResponse(res);
      if (res.readyForSubmission) {
        toast.success(res.message || "Candidature soumise avec succès !");
        setMessage(null);
        setMissing([]);
        setSubmitted(true);
      } else {
        toast.error(res.message || "Impossible de soumettre la candidature.");
        setMessage(res.message ?? "");
        setMissing(res.missing || []);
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
                <li><b>Nom :</b> {step1Data.lastName}</li>
                <li><b>Prénoms :</b> {Array.isArray(step1Data.firstNames) ? step1Data.firstNames.map(f => typeof f === 'string' ? f : (f as { value: string }).value).join(", ") : ""}</li>
                <li><b>Genre :</b> {step1Data.gender}</li>
                <li><b>Date de naissance :</b> {step1Data.birthDate}</li>
                <li><b>Nationalité :</b> {step1Data.nationality}</li>
                <li><b>Type de pièce :</b> {step1Data.idType}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Coordonnées</div>
            {step2Data ? (
              <ul className="text-sm text-gray-700">
                <li><b>Téléphone :</b> {step2Data.phone}</li>
                <li><b>Email :</b> {step2Data.email}</li>
                <li><b>Adresse :</b> {step2Data.address}</li>
                <li><b>Pays :</b> {step2Data.country}</li>
                <li><b>Ville :</b> {step2Data.city}</li>
                <li><b>Quartier :</b> {step2Data.district}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Parcours scolaire</div>
            {step3Data ? (
              <ul className="text-sm text-gray-700">
                <li><b>École précédente :</b> {step3Data.previousSchool}</li>
                <li><b>Niveau d&apos;éducation :</b> {step3Data.educationLevel}</li>
                <li><b>Année d&apos;obtention :</b> {step3Data.graduationYear}</li>
                <li><b>Mention :</b> {step3Data.honors}</li>
                <li><b>Pays du diplôme :</b> {step3Data.diplomaCountry}</li>
              </ul>
            ) : <span className="text-gray-400">Non renseigné</span>}
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Documents</div>
            <ul className="space-y-2">
              {documents?.map((doc) => (
                <li key={doc.id} className="flex items-center gap-2">
                  <span>{doc.fileName}</span>
                  <Badge variant={doc.status === "VALIDATED" ? "default" : doc.status === "REJECTED" ? "destructive" : "outline"}>{doc.status}</Badge>
                </li>
              ))}
            </ul>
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
              {!canSubmit && submissionStatus && !submissionStatus.readyForSubmission && (
                <div className="mb-2 text-sm text-red-600 text-right max-w-md">
                  {submissionStatus.message || "Veuillez compléter toutes les étapes, uploader tous les documents requis et sélectionner une filière principale avant de soumettre votre candidature."}
                </div>
              )}
              <Button onClick={handleSubmit} disabled={loading || submitted}>
                {loading ? "Soumission..." : submitted ? "Candidature soumise" : "Soumettre ma candidature"}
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