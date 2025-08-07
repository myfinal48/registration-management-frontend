"use client";
import { useApplicationById, useValidateApplication } from "@/hooks/useApplication";
import { useStepsByIds, useValidateStep } from "@/hooks/useRegistration";
import { useMajor } from "@/hooks/useMajors";

import { Separator } from "@/components/ui/separator";
import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Step1Data,
  Step2Data,
  Step3Data,
  StepStatus,
  ApplicationStatus,
  StepRegistration,
} from "@/types";
import { Badge } from "@/components/ui/badge";
// import { getStatusBadge } from "@/lib/utils";
import { useApplicationDocuments, useDownloadDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon, CheckIcon, XIcon, Download } from "lucide-react";
import { StepValidationDialog } from "./StepValidationDialog";
import { ApplicationValidationDialog } from "@/components/modules/dashboard/agent/applications/ApplicationValidationDialog";
import { useRouter } from "next/navigation";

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
        <div className="text-red-500">
          Erreur lors du chargement des données
        </div>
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

    return (
      <div className="flex flex-col gap-6">
        {/* Step 1 */}
        {stepsMap.has(1) && (
          <section>
            <h2 className="mb-2 font-medium">
              Étape 1 – Informations personnelles
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(1)?.dataObject as
                  | Step1Data
                  | undefined;
                if (!data) return null;
                const rows = [
                  ["Nom", data.lastName],
                  ["Prénoms", data.firstNames.join(" ")],
                  ["Sexe", data.gender],
                  ["Date de naissance", data.birthDate],
                  ["Nationalité", data.nationality],
                  ["Type d'identité", data.idType],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
            <StepMeta num={1} />
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 2 */}
        {stepsMap.has(2) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 2 – Coordonnées</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(2)?.dataObject as
                  | Step2Data
                  | undefined;
                if (!data) return null;
                const rows = [
                  ["Téléphone", data.phone],
                  ["Email", data.email],
                  ["Adresse", data.address],
                  ["Pays", data.country],
                  ["Ville", data.city],
                  ["District", data.district],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
            <StepMeta num={2} />
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 3 */}
        {stepsMap.has(3) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 3 – Parcours scolaire</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(3)?.dataObject as
                  | Step3Data
                  | undefined;
                if (!data) return null;
                const rows = [
                  ["École précédente", data.previousSchool],
                  ["Niveau d'éducation", data.educationLevel],
                  ["Année d'obtention", data.graduationYear],
                  ["Mention", data.honors],
                  ["Pays du diplôme", data.diplomaCountry],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
            <StepMeta num={3} />
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 4 documents */}
        {stepsMap.has(4) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 4 – Documents</h2>
            {docsLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <>
                <div className="space-y-1 text-sm">
                  {documents.length === 0 && <p>Aucun document trouvé.</p>}
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                      <div className="flex flex-1 items-center gap-4">
                        <div className="flex flex-col">
                          <p className="font-medium">{doc.fileName}</p>
                          <p className="text-sm text-muted-foreground">{doc.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Download
                          className="h-5 w-5 cursor-pointer text-muted-foreground transition-colors hover:text-primary"
                          onClick={() =>
                            downloadMutation.mutate({
                              id: doc.id,
                              fileName: doc.fileName,
                            })
                          }
                        />
                        {/* <Badge variant={getStatusBadge(doc.status)}>{doc.status}</Badge> */}
                      </div>
                    </div>
                  ))}
                </div>
                <StepMeta num={4} />
              </>
            )}
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 5 – Majors */}
        {application && (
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
        )}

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
