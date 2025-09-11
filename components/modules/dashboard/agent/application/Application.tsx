"use client";
import { useValidateApplication, useApplicationDetails } from "@/hooks/useApplication";
import { useStepsByIds, useValidateStep } from "@/hooks/useRegistration";


import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  StepStatus,
  ApplicationStatus,
  StepRegistration,
} from "@/types";
import { Badge } from "@/components/ui/badge";
import { useDownloadDocument, useValidateDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon, CheckIcon, XIcon, Download, TriangleAlert } from "lucide-react";
import { ApplicationValidationDialog } from "@/components/modules/dashboard/agent/applications";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/global";
import { StepValidationDialog, StepDisplay } from "@/components/modules/dashboard/agent/application";
// useApplicationDetails imported above
import type { DocumentDTO } from "@/types/application";

// --- Extracted helpers to reduce nesting and avoid inner component definitions ---
const badgeVariant = (status: StepStatus) => {
  switch (status) {
    case StepStatus.VALIDATED: return "default" as const;
    case StepStatus.REJECTED: return "destructive" as const;
    default: return "secondary" as const;
  }
};

const getStatusBadgeVariant = (status: ApplicationStatus) => {
  switch (status) {
    case ApplicationStatus.APPROVED: return "default" as const;
    case ApplicationStatus.REJECTED: return "destructive" as const;
    default: return "secondary" as const;
  }
};

interface StepMetaProps {
  step: StepRegistration;
  onValidate: () => void;
  onReject: () => void;
}

function StepMeta({ step, onValidate, onReject }: Readonly<StepMetaProps>) {
  return (
    <div>
      <p className="text-xs text-muted-foreground p-2 bg-muted rounded-sm">{step.validationComment && <span className="italic">• {step.validationComment}</span>}</p>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Badge className="p-1 text-[.5rem]" variant={badgeVariant(step.status)}>{step.status}</Badge>
          <span>{new Date(step.lastModifiedDate).toLocaleDateString()}</span>
        </div>
        <div className="flex gap-2">
          {step.status !== StepStatus.VALIDATED && (
            <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={onValidate}>
              <CheckIcon className="mr-1 h-3 w-3" /> Valider
            </Button>
          )}
          {step.status !== StepStatus.REJECTED && (
            <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-xs text-red-600 hover:text-red-700" onClick={onReject}>
              <XIcon className="mr-1 h-3 w-3" /> Rejeter
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

interface AgentApplicationProps {
  applicationId: string;
}

export function AgentApplication({
  applicationId,
}: Readonly<AgentApplicationProps>) {
  const router = useRouter();
  const id = Number(applicationId);
  const {
    data: applicationDetails,
    isLoading: appLoading,
    isError: appError,
  } = useApplicationDetails(id);

  const application = applicationDetails?.application;
  const stepDetails = applicationDetails?.steps || [];
  const documents = applicationDetails?.documents || [];
  const primaryMaj = applicationDetails?.primaryMajor;
  const secondaryMaj = applicationDetails?.secondaryMajor;

  const stepIds = stepDetails.map(s => s.id);
  const downloadMutation = useDownloadDocument();
  const validateDocumentMutation = useValidateDocument(id);
  const validateStepMutation = useValidateStep(stepIds);
  const validateApplicationMutation = useValidateApplication();
  const [dialogState, setDialogState] = React.useState<{ open: boolean; action: "approve" | "reject" | null }>({ open: false, action: null });

  const [validationDialog, setValidationDialog] = React.useState<{
    open: boolean;
    stepId: number;
    stepNumber: number;
    action: "validate" | "reject";
  }>({ open: false, stepId: 0, stepNumber: 0, action: "validate" });
  const {
    data: steps,
    isLoading: stepsLoading,
    isError: stepsError,
  } = useStepsByIds(stepIds);

  const renderContent = () => {
    if (appLoading) {
      return <Skeleton className="h-40 w-full" />;
    }
    if (appError || !application) {
      return (
        <EmptyState title="Erreur de chargement" icon={TriangleAlert} description="Impossible de charger les détails de la candidature." />
      );
    }

    if (stepsLoading) {
      return <Skeleton className="h-40 w-full" />;
    }
    if (stepsError || !steps) {
      return (
        <EmptyState title="Erreur de chargement" icon={TriangleAlert} description="Impossible de charger les étapes de la candidature." />
      );
    }

    const stepTitles: { [key: number]: string } = {
      1: "Étape 1 – Informations personnelles",
      2: "Étape 2 – Coordonnées",
      3: "Étape 3 – Parcours scolaire",
    };

    const sortedSteps = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);
    const allStepsValidated = sortedSteps.length > 0 && sortedSteps.every((s) => s.status === StepStatus.VALIDATED);

    return (
      <>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedSteps.map(step => (
            step.stepNumber < 4 ? (
              <Card key={step.id} className="p-4">
                <CardHeader className="p-0"><CardTitle className="text-lg">{stepTitles[step.stepNumber] || `Étape ${step.stepNumber}`}</CardTitle></CardHeader>
                <CardContent className="flex-grow p-0"><StepDisplay step={step} /></CardContent>
                <StepMeta
                  step={step}
                  onValidate={() => setValidationDialog({ open: true, stepId: step.id, stepNumber: step.stepNumber, action: "validate" })}
                  onReject={() => setValidationDialog({ open: true, stepId: step.id, stepNumber: step.stepNumber, action: "reject" })}
                />
              </Card>
            ) : step.stepNumber === 4 ? (
              <Card key={step.id} className="md:col-span-2 lg:col-span-3 p-4">
                <CardHeader className="p-0"><CardTitle className="text-lg">Étape 4 – Documents</CardTitle></CardHeader>
                <CardContent className="flex-grow p-0">
                  {documents.length === 0 ? <p className="text-sm text-muted-foreground">Aucun document trouvé.</p> : (
                    <ul className="space-y-2">
                      {documents.map((doc: DocumentDTO & { validationComment?: string; type?: string }) => {
                        const docStatus = doc.status;
                        const docType = doc.documentType ?? doc.type;
                        const validationComment = doc.validationComment;
                        return (
                          <li key={doc.id} className="flex items-center justify-between rounded-md border p-3">
                            <div className="flex flex-col">
                              <p className="font-medium text-sm">{doc.fileName}</p>
                              <p className="text-xs text-muted-foreground">{docType}</p>
                              {docStatus && (
                                <p className="text-[11px] mt-1">
                                  Statut: <span className="font-medium">{docStatus}</span>{validationComment ? ` — ${validationComment}` : ""}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button type="button" size="icon" variant="outline" onClick={() => downloadMutation.mutate({ id: doc.id, fileName: doc.fileName })} disabled={downloadMutation.isPending} className="cursor-pointer">
                                <Download className="h-4 w-4" />
                              </Button>
                              {docStatus !== 'VALIDATED' && (
                                <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-xs" disabled={validateDocumentMutation.isPending}
                                  onClick={() => validateDocumentMutation.mutate({ id: doc.id, status: "VALIDATED" })}>
                                  <CheckIcon className="mr-1 h-3 w-3" /> Valider
                                </Button>
                              )}
                              {docStatus !== 'REJECTED' && (
                                <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-xs text-red-600 hover:text-red-700" disabled={validateDocumentMutation.isPending}
                                  onClick={() => {
                                    const comment = window.prompt("Raison du rejet (obligatoire)");
                                    if (comment && comment.trim().length > 0) {
                                      validateDocumentMutation.mutate({ id: doc.id, status: "REJECTED", comment });
                                    }
                                  }}>
                                  <XIcon className="mr-1 h-3 w-3" /> Rejeter
                                </Button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
                <StepMeta
                  step={step}
                  onValidate={() => setValidationDialog({ open: true, stepId: step.id, stepNumber: step.stepNumber, action: "validate" })}
                  onReject={() => setValidationDialog({ open: true, stepId: step.id, stepNumber: step.stepNumber, action: "reject" })}
                />
              </Card>
            ) : step.stepNumber === 5 ? (
              <Card key={step.id} className="md:col-span-2 lg:col-span-3 p-4 gap-2">
                <CardHeader className="p-0 mb-0">
                  <CardTitle className="text-lg">Étape 5 – Choix des filières</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground">Filière principale</span>
                    <span className="text-sm">{primaryMaj?.name ?? "Non spécifiée"}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground">Filière secondaire</span>
                    <span className="text-sm">{secondaryMaj?.name ?? "Non spécifiée"}</span>
                  </div>
                </CardContent>
              </Card>
            ) : null
          ))}
        </div>

        <Card className="mt-8 rounded-lg p-4 gap-2">
          <CardHeader className="p-0 mb-0">
            <CardTitle className="text-lg">Statut de la candidature</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between p-0">
            <div className="flex items-center gap-4">
              <span className="font-medium">Statut actuel:</span>
              <Badge variant={getStatusBadgeVariant(application.applicationStatus as ApplicationStatus)} className="text-sm">
                {application.applicationStatus}
              </Badge>
            </div>
            <div className="flex gap-2">
              {application.applicationStatus !== ApplicationStatus.APPROVED && (
                <Button
                  type="button"
                  onClick={() => setDialogState({ open: true, action: "approve" })}
                  disabled={validateApplicationMutation.isPending || !allStepsValidated}
                  variant="default"
                  title={!allStepsValidated ? "Toutes les étapes doivent être validées avant d'approuver la candidature" : undefined}
                >
                  Approuver
                </Button>
              )}
              {application.applicationStatus !== ApplicationStatus.REJECTED && (
                <Button type="button" onClick={() => setDialogState({ open: true, action: "reject" })} disabled={validateApplicationMutation.isPending} variant="destructive">Rejeter</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </>
    );
  };

  return (
    <div className="container mx-auto py-8">
      <h2 className="text-2xl font-bold mb-6">Gestion des &eacute;tapes de candidature</h2>
      <Button variant="outline" className="mb-6 text-sm cursor-pointer" onClick={router.back}>
        <ArrowLeftIcon className="mr-1 h-4 w-4" /> Retour
      </Button>
      {renderContent()}
      <StepValidationDialog
        open={validationDialog.open}
        onOpenChange={(open) => setValidationDialog((prev) => ({ ...prev, open }))}
        stepId={validationDialog.stepId}
        stepNumber={validationDialog.stepNumber}
        action={validationDialog.action}
        onSubmit={async (data) => { await validateStepMutation.mutateAsync(data); }}
      />
      {application && dialogState.action && (
        <ApplicationValidationDialog
          open={dialogState.open}
          onOpenChange={(isOpen) => { if (!isOpen) { setDialogState({ open: false, action: null }); }}}
          applicationId={application.id}
          action={dialogState.action === "approve" ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED}
          mutation={validateApplicationMutation}
        />
      )}
    </div>
  );
}
