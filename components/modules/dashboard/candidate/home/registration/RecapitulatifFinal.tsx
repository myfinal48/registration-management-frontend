import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Step1Data, Step2Data, Step3Data } from "@/types/registration";
import type { UploadedDocument } from "@/types/document";

interface RecapitulatifFinalProps {
  step1Data?: Step1Data;
  step2Data?: Step2Data;
  step3Data?: Step3Data;
  documents?: UploadedDocument[];
  onPrevious: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  canSubmit: boolean;
}

export function RecapitulatifFinal({ step1Data, step2Data, step3Data, documents, onPrevious, onSubmit, isSubmitting, canSubmit }: Readonly<RecapitulatifFinalProps>) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Aperçu de votre dossier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="font-semibold mb-1">Informations personnelles</div>
            <pre className="bg-gray-50 p-2 rounded text-xs">{JSON.stringify(step1Data, null, 2)}</pre>
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Coordonnées</div>
            <pre className="bg-gray-50 p-2 rounded text-xs">{JSON.stringify(step2Data, null, 2)}</pre>
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Parcours scolaire</div>
            <pre className="bg-gray-50 p-2 rounded text-xs">{JSON.stringify(step3Data, null, 2)}</pre>
          </div>
          <div className="mb-4">
            <div className="font-semibold mb-1">Documents</div>
            <ul className="space-y-2">
              {documents?.map((doc) => (
                <li key={doc.id} className="flex items-center gap-2">
                  <span>{doc.fileName}</span>
                  <Badge variant={doc.status === "APPROVED" ? "default" : doc.status === "REJECTED" ? "destructive" : "outline"}>{doc.status}</Badge>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={onPrevious} type="button">Retour</Button>
            <Button onClick={onSubmit} disabled={!canSubmit || isSubmitting} type="button">
              {isSubmitting ? "Soumission..." : "Soumettre ma candidature"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 