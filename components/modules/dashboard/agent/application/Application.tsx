"use client";
import { useApplicationById, useValidateApplication } from "@/hooks/useApplication";
import { useStepsByIds, useValidateStep } from "@/hooks/useRegistration";
import { useMajor } from "@/hooks/useMajors";

import { Separator } from "@/components/ui/separator";
import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  StepStatus,
  ApplicationStatus,
  StepRegistration,
} from "@/types";
import { Badge } from "@/components/ui/badge";
import { useApplicationDocuments, useDownloadDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon, CheckIcon, XIcon, Download, TriangleAlert } from "lucide-react";
import { ApplicationValidationDialog } from "@/components/modules/dashboard/agent/applications";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/global";
import { StepValidationDialog, StepDisplay } from "@/components/modules/dashboard/agent/application";

interface AgentApplicationProps {
  applicationId: string;
}

export function AgentApplication({
  applicationId,
}: Readonly<AgentApplicationProps>) {
  const router = useRouter();
  const id = Number(applicationId);
  const {
    data: application,
    isLoading: appLoading,
    isError: appError,
  } = useApplicationById(id);

  const stepIds = application?.stepIds;
  const primaryId = application?.primaryMajorId ?? 0;
  const secondaryId = application?.secondaryMajorId ?? 0;
  const { data: primaryMaj } = useMajor(primaryId);
  const { data: secondaryMaj } = useMajor(secondaryId);
  const { data: documents = [], isLoading: docsLoading } =
    useApplicationDocuments(application?.id);
  const downloadMutation = useDownloadDocument();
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
    if (appLoading || stepsLoading) {
      return <Skeleton className="h-40 w-full" />;
    }
    if (appError || stepsError || !application || !steps) {
      return (
        <EmptyState title="Erreur lors du chargement des données" icon={TriangleAlert} description="Une erreur est survenue lors du chargement des postes a louer" />
      );
    }

    const stepsMap = new Map<number, StepRegistration>();

    const badgeVariant = (status: StepStatus) => {
      switch (status) {
        case StepStatus.VALIDATED:
          return "default";
        case StepStatus.REJECTED:
          return "destructive";
        default:
          return "secondary";
      }
    };

    const getStatusBadgeVariant = (status: ApplicationStatus) => {
      switch (status) {
        case ApplicationStatus.APPROVED:
          return "default";
        case ApplicationStatus.REJECTED:
          return "destructive";
        default:
          return "secondary";
      }
    };



    const StepMeta = ({ num }: { num: number }) => {
      const step = stepsMap.get(num);
      if (!step) return null;
      return (
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Badge className="p-1" variant={badgeVariant(step.status)}>{step.status}</Badge>
            <span>{new Date(step.lastModifiedDate).toLocaleDateString()}</span>
            {step.validationComment && (
              <span className="italic">• {step.validationComment}</span>
            )}
          </div>

          <div className="flex gap-2">
            {step.status !== StepStatus.VALIDATED && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs"
                onClick={() =>
                  setValidationDialog({
                    open: true,
                    stepId: step.id,
                    stepNumber: num,
                    action: "validate",
                  })
                }
              >
                <CheckIcon className="mr-1 h-3 w-3" />
                Valider
              </Button>
            )}

            {step.status !== StepStatus.REJECTED && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs text-red-600 hover:text-red-700"
                onClick={() =>
                  setValidationDialog({
                    open: true,
                    stepId: step.id,
                    stepNumber: num,
                    action: "reject",
                  })
                }
              >
                <XIcon className="mr-1 h-3 w-3" />
                Rejeter
              </Button>
            )}
          </div>
        </div>
      );
    };

    steps.forEach((s) => stepsMap.set(s.stepNumber, s));

    const stepTitles: { [key: number]: string } = {
      1: "Étape 1 – Informations personnelles",
      2: "Étape 2 – Coordonnées",
      3: "Étape 3 – Parcours scolaire",
      4: "Étape 4 – Documents",
    };

    const sortedSteps = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);

    return (
      <div className="flex flex-col gap-6">
        {sortedSteps
          .filter((step) => step.stepNumber < 4)
          .map((step, index, arr) => (
            <React.Fragment key={step.id}>
              <section>
                <h2 className="mb-2 font-medium">
                  {stepTitles[step.stepNumber] || `Étape ${step.stepNumber}`}
                </h2>
                <StepDisplay step={step} />
                <StepMeta num={step.stepNumber} />
              </section>
              {index < arr.length - 1 && <Separator className="my-1" />}
            </React.Fragment>
          ))}
        <Separator className="my-1" />
        {/* Step 4 documents */}
        {stepsMap.has(4) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 4 – Documents</h2>
            {docsLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <>
                <Card className="py-2 px-0 shadow-none border-none">
                  <CardContent className="px-0">
                    {documents.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Aucun document trouvé.</p>
                    ) : (
                      <ul className="space-y-2">
                        {documents.map((doc) => (
                          <li key={doc.id} className="flex items-center justify-between rounded-md border p-3">
                            <div className="flex flex-col">
                              <p className="font-medium text-sm">{doc.fileName}</p>
                              <p className="text-xs text-muted-foreground">{doc.type}</p>
                            </div>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => downloadMutation.mutate({ id: doc.id, fileName: doc.fileName })}
                              disabled={downloadMutation.isPending}
                              className="cursor-pointer"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
                <StepMeta num={4} />
              </>
            )}
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 5 – Majors */}
        <section>
          <h2 className="mb-2 font-medium">Étape 5 – Filières choisies</h2>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="flex gap-4 py-1">
              <span className="font-bold">Filière principale</span>
              <span>{primaryMaj?.name ?? "—"}</span>
            </div>
            <div className="flex gap-4 py-1">
              <span className="font-bold">Filière secondaire</span>
              <span>{secondaryMaj?.name ?? "—"}</span>
            </div>
          </div>
        </section>

        <Separator className="my-4" />

        {/* Application Status & Actions */}
        <section className="p-4 bg-slate-50 rounded-lg">
          <h2 className="mb-4 text-lg font-semibold">Statut de la candidature</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="font-medium">Statut actuel:</span>
              <Badge variant={getStatusBadgeVariant(application.applicationStatus as ApplicationStatus)} className="text-sm">
                {application.applicationStatus}
              </Badge>
            </div>
            <div className="flex gap-2">
              {application.applicationStatus !== ApplicationStatus.APPROVED ? (
                <Button
                  onClick={() => setDialogState({ open: true, action: "approve" })}
                  disabled={validateApplicationMutation.isPending}
                  variant="default"
                >
                  Approuver
                </Button>
              ) : (
                <Button
                  onClick={() => setDialogState({ open: true, action: "reject" })}
                  disabled={validateApplicationMutation.isPending}
                  variant="destructive"
                >
                  Rejeter
                </Button>
              )}
            </div>
          </div>
        </section>
      </div>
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
        onOpenChange={(open) =>
          setValidationDialog((prev) => ({ ...prev, open }))
        }
        stepId={validationDialog.stepId}
        stepNumber={validationDialog.stepNumber}
        action={validationDialog.action}
        onSubmit={async (data) => {
          await validateStepMutation.mutateAsync(data);
        }}
      />
      {application && dialogState.action && (
        <ApplicationValidationDialog
          open={dialogState.open}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setDialogState({ open: false, action: null });
            }
          }}
          applicationId={application.id}
          action={
            dialogState.action === "approve"
              ? ApplicationStatus.APPROVED
              : ApplicationStatus.REJECTED
          }
          mutation={validateApplicationMutation}
        />
      )}
    </div>
  );
}
