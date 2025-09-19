"use client";

import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMyApplicationById, useMyApplicationDetails } from "@/hooks/useApplication";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { Calendar, BookOpen, User, FileText, ArrowLeft } from "lucide-react";
import type { StepRegistrationDTO, Step1DTO, Step2DTO, Step3DTO, UploadedDocumentDTO } from "@/types";

export default function CandidateApplicationDetails() {
  const params = useParams();
  const router = useRouter();
  const idParam = params?.id as string;
  const id = Number(idParam);

  const { data: application, isLoading, error, refetch } = useMyApplicationById(id);
  const { data: details } = useMyApplicationDetails(id);
  const { data: documents = [] } = useApplicationDocuments(application?.id);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "SUBMITTED":
        return "bg-blue-100 text-blue-800";
      case "IN_PROGRESS":
        return "bg-yellow-100 text-yellow-800";
      case "APPROVED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "PAID":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen size="lg" message="Chargement des détails de la candidature..." />;
  if (error || !application) return <ErrorMessage message="Impossible de charger la candidature." onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => router.back()} className="cursor-pointer">
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <h2 className="text-2xl font-bold">Candidature {application.id}</h2>
        </div>
        <Badge className={getStatusColor(application.applicationStatus)}>
          {application.applicationStatus}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informations générales</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {application.session && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Session</p>
                <p className="text-sm text-foreground">{application.session.name}</p>
              </div>
            </div>
          )}
          {application.primaryMajor && (
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Filière principale</p>
                <p className="text-sm text-foreground">{application.primaryMajor.name}</p>
              </div>
            </div>
          )}
          {application.secondaryMajor && (
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Filière secondaire</p>
                <p className="text-sm text-foreground">{application.secondaryMajor.name}</p>
              </div>
            </div>
          )}
          {application.assignedAgent && (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Agent assigné</p>
                <p className="text-sm text-foreground">{application.assignedAgent.firstName} {application.assignedAgent.lastName}</p>
              </div>
            </div>
          )}
          {application.submissionDate && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">
                Soumise le {new Date(application.submissionDate).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {details?.steps && details.steps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Détails des étapes 1 à 3</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {([1,2,3] as const).map((n) => {
              const step = details.steps.find((s: StepRegistrationDTO) => s.stepNumber === n);
              if (!step) return null;
              const data = (step.dataObject || {}) as Partial<Step1DTO & Step2DTO & Step3DTO>;
              const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
                <div>
                  <h4 className="font-medium mb-2">{title}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {children}
                  </div>
                </div>
              );
              const Row = ({ label, value }: { label: string; value?: string }) => (
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">{label}</span>
                  <span className="text-foreground text-sm break-words">{value || "—"}</span>
                </div>
              );
              const validationComment = (step as StepRegistrationDTO & { validationComment?: string }).validationComment;
              return (
                <div
                  key={n}
                  className={`space-y-3 rounded-lg border p-4 ${n % 2 === 1 ? 'bg-muted' : 'bg-card'}`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Étape {n}</h3>
                    <Badge variant={step.status === "VALIDATED" ? "default" : step.status === "IN_PROGRESS" ? "secondary" : "secondary"}>
                      {step.status}
                    </Badge>
                  </div>
                  {n === 1 && (
                    <Section title="Informations personnelles">
                      <Row label="Nom" value={String((data as Step1DTO)?.lastName || '')} />
                      <Row label="Prénoms" value={(Array.isArray((data as Step1DTO)?.firstNames) ? (data as Step1DTO).firstNames.join(" ") : undefined)} />
                      <Row label="Sexe" value={String((data as Step1DTO)?.gender || '')} />
                      <Row label="Date de naissance" value={String((data as Step1DTO)?.birthDate || '')} />
                      <Row label="Nationalité" value={String((data as Step1DTO)?.nationality || '')} />
                      <Row label="Type de pièce" value={String((data as Step1DTO)?.idType || '')} />
                    </Section>
                  )}
                  {n === 2 && (
                    <Section title="Coordonnées">
                      <Row label="Téléphone" value={String((data as Step2DTO)?.phone || '')} />
                      <Row label="Email" value={String((data as Step2DTO)?.email || '')} />
                      <Row label="Adresse" value={String((data as Step2DTO)?.address || '')} />
                      <Row label="Pays" value={String((data as Step2DTO)?.country || '')} />
                      <Row label="Ville" value={String((data as Step2DTO)?.city || '')} />
                      <Row label="Quartier" value={String((data as Step2DTO)?.district || '')} />
                    </Section>
                  )}
                  {n === 3 && (
                    <Section title="Parcours académique">
                      <Row label="Etablissement précédent" value={String((data as Step3DTO)?.previousSchool || '')} />
                      <Row label="Niveau d'études" value={String((data as Step3DTO)?.educationLevel || '')} />
                      <Row label="Année d'obtention" value={String((data as Step3DTO)?.graduationYear || '')} />
                      <Row label="Mentions" value={String((data as Step3DTO)?.honors || '')} />
                      <Row label="Pays du diplôme" value={String((data as Step3DTO)?.diplomaCountry || '')} />
                    </Section>
                  )}

                  {step.status === "REJECTED" && validationComment && (
                    <div className="rounded-md border border-destructive/20 bg-destructive/10 text-destructive p-3 text-sm">
                      Raison du rejet: <span className="font-medium">{String(validationComment)}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Documents</CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun document disponible.</p>
          ) : (
            <ul className="space-y-2">
              {documents.map((doc: UploadedDocumentDTO) => {
                const status = doc.status;
                const reason = doc.validationComment;
                const type = doc.type;
                return (
                  <li key={doc.id} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex flex-col gap-1 w-full">
                      <p className="font-medium text-sm text-foreground">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">{String(type)}</p>
                      {status && (
                        <p className="text-[11px]">
                          Statut: <span className="font-medium">{status}</span>
                        </p>
                      )}
                      {status === 'REJECTED' && !!reason && (
                        <div className="mt-1 rounded-md border border-destructive/20 bg-destructive/10 text-destructive p-2 text-xs">
                          Raison du rejet: <span className="font-medium">{reason}</span>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

