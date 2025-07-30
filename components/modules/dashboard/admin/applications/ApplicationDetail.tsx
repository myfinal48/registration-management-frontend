"use client";

import * as React from "react";
import { useApplicationById } from "@/hooks/useApplication";
import { useUsers } from "@/hooks/useUsers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { EmptyState } from "@/components/global/empty-state";
import { ApplicationActionsDialog } from "./ApplicationActionsDialog";
import {
  User,
  Calendar,
  GraduationCap,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  UserCheck,
  ArrowLeft
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useRouter } from "next/navigation";

interface ApplicationDetailProps {
  applicationId: number;
}

const statusConfig = {
  SUBMITTED: { label: "Soumise", icon: FileText, color: "bg-blue-100 text-blue-800" },
  IN_PROGRESS: { label: "En cours", icon: Clock, color: "bg-yellow-100 text-yellow-800" },
  APPROVED: { label: "Approuvée", icon: CheckCircle, color: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejetée", icon: XCircle, color: "bg-red-100 text-red-800" },
  PAID: { label: "Payée", icon: CheckCircle, color: "bg-emerald-100 text-emerald-800" }
};

const stepStatusConfig = {
  NOT_STARTED: { label: "Non commencée", icon: AlertCircle, color: "text-gray-500" },
  IN_PROGRESS: { label: "En cours", icon: Clock, color: "text-yellow-600" },
  VALIDATED: { label: "Validée", icon: CheckCircle, color: "text-green-600" }
};

export function ApplicationDetail({ applicationId }: Readonly<ApplicationDetailProps>) {
  const router = useRouter();
  const { data: application, isLoading, error } = useApplicationById(applicationId);
  const { getUsers } = useUsers();
  const agents = getUsers.data;
  
  const [selectedAction, setSelectedAction] = React.useState<string>("");
  const [showActionsDialog, setShowActionsDialog] = React.useState(false);

  // Calculer la progression des étapes
  const stepsProgress = React.useMemo(() => {
    if (!application || !application.steps || application.steps.length === 0) {
      return { completed: 0, total: 0, percentage: 0 };
    }
    
    const completed = application.steps.filter(step => step.status === "VALIDATED").length;
    const total = application.steps.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { completed, total, percentage };
  }, [application]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !application) {
    return (
      <EmptyState
        icon={FileText}
        title="Candidature introuvable"
        description="La candidature demandée n'existe pas ou n'est pas accessible"
      />
    );
  }

  const statusInfo = statusConfig[application.applicationStatus as keyof typeof statusConfig];
  const StatusIcon = statusInfo?.icon || FileText;

  const handleAction = (action: string) => {
    setSelectedAction(action);
    setShowActionsDialog(true);
  };

  return (
    <div className="w-full space-y-6">
      {/* En-tête avec navigation */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            Candidature {application.id}
          </h1>
          <p className="text-muted-foreground">
            {application.user.firstName} {application.user.lastName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations générales */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="candidate-name" className="text-sm font-medium text-muted-foreground">Candidat</label>
                  <p id="candidate-name" className="text-lg font-medium">
                    {application.user.firstName} {application.user.lastName}
                  </p>
                </div>
                <div>
                  <label htmlFor="user-email" className="text-sm font-medium text-muted-foreground">Email</label>
                  <p id="user-email">{application.user.email}</p>
                </div>
                <div>
                  <label htmlFor="application-status" className="text-sm font-medium text-muted-foreground">Statut</label>
                  <div className="flex items-center gap-2" id="application-status">
                    <StatusIcon className="h-4 w-4" />
                    <Badge className={statusInfo?.color}>
                      {statusInfo?.label || application.applicationStatus}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label htmlFor="submission-date" className="text-sm font-medium text-muted-foreground">Date de soumission</label>
                  <p id="submission-date">
                    {application.submissionDate ? (
                      format(new Date(application.submissionDate), "dd MMMM yyyy à HH:mm", { locale: fr })
                    ) : (
                      "Non soumise"
                    )}
                  </p>
                </div>
              </div>

              {application.session && (
                <div>
                  <label htmlFor="session-badge" className="text-sm font-medium text-muted-foreground">Session</label>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <Badge id="session-badge" variant="outline">{application.session.name}</Badge>
                  </div>
                </div>
              )}

              {application.assignedAgent && (
                <div>
                  <label htmlFor="assigned-agent" className="text-sm font-medium text-muted-foreground">Agent assigné</label>
                  <div id="assigned-agent" className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-green-600" />
                    <span>
                      {application.assignedAgent.firstName} {application.assignedAgent.lastName}
                    </span>
                    <Badge variant="secondary">{application.assignedAgent.email}</Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filières choisies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Filières choisies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {application.primaryMajor ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="default">1er choix</Badge>
                    <span className="font-medium">{application.primaryMajor.name}</span>
                    <Badge variant="outline">{application.primaryMajor.code}</Badge>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Aucune filière principale sélectionnée</p>
                )}

                {application.secondaryMajor ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">2e choix</Badge>
                    <span className="font-medium">{application.secondaryMajor.name}</span>
                    <Badge variant="outline">{application.secondaryMajor.code}</Badge>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Aucune filière secondaire sélectionnée</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Progression des étapes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Progression des étapes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Progress value={stepsProgress.percentage} className="flex-1" />
                <span className="text-sm font-medium">
                  {stepsProgress.percentage}% ({stepsProgress.completed}/{stepsProgress.total})
                </span>
              </div>

              <div className="space-y-3">
                {application.steps?.map((step) => {
                  const stepConfig = stepStatusConfig[step.status as keyof typeof stepStatusConfig];
                  const StepIcon = stepConfig?.icon || AlertCircle;
                  
                  return (
                    <div key={step.stepNumber} className="flex items-center gap-3 p-3 border rounded-lg">
                      <StepIcon className={`h-5 w-5 ${stepConfig?.color}`} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Étape {step.stepNumber}</span>
                          <Badge 
                            variant={step.status === "VALIDATED" ? "default" : "outline"}
                            className={stepConfig?.color}
                          >
                            {stepConfig?.label || step.status}
                          </Badge>
                        </div>
                        {step.lastModifiedDate && (
                          <p className="text-sm text-muted-foreground">
                            Dernière modification: {format(new Date(step.lastModifiedDate), "dd/MM/yyyy à HH:mm", { locale: fr })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Colonne latérale - Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!application.assignedAgent ? (
                <Button 
                  className="w-full" 
                  onClick={() => handleAction("assign")}
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Assigner un agent
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleAction("reassign")}
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Réassigner l&apos;agent
                </Button>
              )}

              <Separator />

              {application.applicationStatus === "SUBMITTED" && (
                <>
                  <Button 
                    className="w-full" 
                    onClick={() => handleAction("approve")}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approuver
                  </Button>
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={() => handleAction("reject")}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Rejeter
                  </Button>
                </>
              )}

              {application.applicationStatus === "APPROVED" && (
                <Button 
                  className="w-full" 
                  onClick={() => handleAction("markPaid")}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Marquer comme payée
                </Button>
              )}

              <Separator />

              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => handleAction("revert")}
              >
                Remettre en cours
              </Button>

              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => handleAction("resetSteps")}
              >
                Réinitialiser les étapes
              </Button>
            </CardContent>
          </Card>

          {/* Informations supplémentaires */}
          <Card>
            <CardHeader>
              <CardTitle>Informations système</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="font-medium">ID candidature:</span> {application.id}
              </div>
              <div>
                <span className="font-medium">ID utilisateur:</span> {application.user.id}
              </div>
              {application.appeals && application.appeals.length > 0 && (
                <div>
                  <span className="font-medium">Recours:</span> {application.appeals.length}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog pour les actions */}
      {showActionsDialog && (
        <ApplicationActionsDialog
          application={application}
          actionType={selectedAction}
          agents={agents || []}
          open={showActionsDialog}
          onOpenChange={(open) => {
            setShowActionsDialog(open);
            if (!open) setSelectedAction("");
          }}
        />
      )}
    </div>
  );
}