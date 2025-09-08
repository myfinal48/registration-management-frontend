"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import {
  User as UserIcon,
  Calendar,
  GraduationCap,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  UserCheck,
  ArrowLeft, AlertTriangle, FileQuestion
} from "lucide-react";

import { useApplicationById } from "@/hooks/useApplication";
import { useUsers } from "@/hooks/useUsers";
import { useAgents } from "@/hooks/useStaff";
import { useMajors } from "@/hooks/useMajors";
import { useSessions } from "@/hooks/useSessions";

import { User } from "@/types/user";
import { Major } from "@/types/major";
import { Session } from "@/types/session";
import { ApplicationStatus, StepStatusDTO } from "@/types";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { EmptyState } from "@/components/global/empty-state";

interface ApplicationDetailProps {
  applicationId: number;
}

// UI config for step statuses (VALIDATED, IN_PROGRESS, NOT_STARTED)
const stepStatusUi: Record<StepStatusDTO["status"], { label: string; icon: LucideIcon; color: string }> = {
  VALIDATED: { label: "Validée", icon: CheckCircle, color: "bg-green-100 text-green-800" },
  IN_PROGRESS: { label: "En cours", icon: Clock, color: "bg-yellow-100 text-yellow-800" },
  NOT_STARTED: { label: "Non commencée", icon: FileText, color: "bg-gray-100 text-gray-800" },
};

import { LucideIcon } from "lucide-react";

const applicationStatusConfig: Record<ApplicationStatus, { label: string; icon: LucideIcon; color: string }> = {
  [ApplicationStatus.SUBMITTED]: { label: "Soumise", icon: FileText, color: "bg-blue-100 text-blue-800" },
  [ApplicationStatus.IN_PROGRESS]: { label: "En cours", icon: Clock, color: "bg-yellow-100 text-yellow-800" },
  [ApplicationStatus.APPROVED]: { label: "Approuvée", icon: CheckCircle, color: "bg-green-100 text-green-800" },
  [ApplicationStatus.REJECTED]: { label: "Rejetée", icon: XCircle, color: "bg-red-100 text-red-800" },
  [ApplicationStatus.PENDING_PAYMENT]: { label: "En attente de paiement", icon: Clock, color: "bg-orange-100 text-orange-800" },
  [ApplicationStatus.PAID]: { label: "Payée", icon: CheckCircle, color: "bg-emerald-100 text-emerald-800" }
};


export function ApplicationDetail({ applicationId }: Readonly<ApplicationDetailProps>) {
  const router = useRouter();
  const { data: application, isLoading: isLoadingApplication, error } = useApplicationById(applicationId);
  const agentsQuery = useAgents();
  const majorsQuery = useMajors();
  const { getSessions } = useSessions();
  const { getUsers } = useUsers();

  const agents = agentsQuery.data ?? [];
  const majors = majorsQuery.data ?? [];
  const sessions = getSessions.data ?? [];
  const users = getUsers.data ?? [];

  const handleAction = (action: string) => {

    console.log(`Action: ${action} on application ${applicationId}`);
  };

  if (isLoadingApplication || getUsers.isLoading || agentsQuery.isLoading || getSessions.isLoading || majorsQuery.isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return <EmptyState icon={AlertTriangle} title="Erreur" description={error.message} />;
  }

  if (!application) {
    return <EmptyState icon={FileQuestion} title="Candidature non trouvée" description="La candidature que vous recherchez n'existe pas." />;
  }

  const candidate = users.find((u: User) => u.id === application?.userId);
  const assignedAgent = agents.find((a: User) => a.id === application?.assignedAgentId);
  const session = sessions.find((s: Session) => s.id === application?.sessionId);
  const primaryMajor = majors.find((m: Major) => m.id === application?.primaryMajorId);
  const secondaryMajor = majors.find((m: Major) => m.id === application?.secondaryMajorId);

  const statusInfo = applicationStatusConfig[application.applicationStatus];
  const StatusIcon = statusInfo?.icon || FileText;

  return (
    <div className="p-6 min-h-screen">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Retour
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl">
                Candidature {application.id}
              </CardTitle>
              <p className="text-muted-foreground">
                {candidate ? `${candidate.firstName} ${candidate.lastName}` : `User ID: ${application?.userId}`}
              </p>
            </div>
            {statusInfo && (
              <Badge className={`${statusInfo.color} px-3 py-1 text-sm font-medium`}>
                <StatusIcon className="mr-2 h-4 w-4" />
                {statusInfo.label}
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 space-y-6">

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Candidat</p>
                  <p className="text-lg font-medium">
                    {candidate ? `${candidate.firstName} ${candidate.lastName}` : `User ID: ${application?.userId}`}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-sm text-muted-foreground">
                    {candidate?.email ?? "N/A"}
                  </p>
                </div>
              </div>

              {session && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Session</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <Badge variant="outline">{session.name}</Badge>
                  </div>
                </div>
              )}

              {assignedAgent && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Agent assigné</p>
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-green-600" />
                    <span>
                      {assignedAgent.firstName} {assignedAgent.lastName}
                    </span>
                    <Badge variant="secondary">{assignedAgent.email}</Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Filières
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {primaryMajor ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="default">1er choix</Badge>
                    <p>{primaryMajor.name}</p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Aucune filière principale sélectionnée</p>
                )}

                {secondaryMajor ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">2e choix</Badge>
                    <p>{secondaryMajor.name}</p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Aucune filière secondaire sélectionnée</p>
                )}
              </div>
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle>Progression des étapes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(() => {
                  const total = application.steps?.length ?? 0;
                  const validated = application.steps?.filter((s) => s.status === "VALIDATED").length ?? 0;
                  const progress = total > 0 ? Math.round((validated / total) * 100) : 0;
                  return <Progress value={progress} className="w-full" />;
                })()}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {application.steps?.map((step: StepStatusDTO) => {
                    const ui = stepStatusUi[step.status];
                    const StepIcon = ui.icon;
                    return (
                      <Card key={step.id} className="p-3">
                        <div className="flex items-center gap-2">
                          <StepIcon className={`h-5 w-5 ${ui.color}`} />
                          <div>
                            <p className="font-medium text-sm">Étape {step.stepNumber}</p>
                            <p className={`text-xs ${ui.color}`}>{ui.label}</p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>


        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button onClick={() => handleAction('APPROVE')} className="w-full justify-start" variant="ghost">
                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                Approuver
              </Button>
              <Button onClick={() => handleAction('REJECT')} className="w-full justify-start" variant="ghost">
                <XCircle className="mr-2 h-4 w-4 text-red-500" />
                Rejeter
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historique</CardTitle>
            </CardHeader>
            <CardContent>
              <Card className="p-4 bg-muted/50">
                <p className="text-muted-foreground text-sm">Aucun historique disponible.</p>
              </Card>
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle>Informations système</CardTitle>
            </CardHeader>
            <CardContent>
              <Card className="p-4 space-y-2 text-sm">
                <div>
                  <span className="font-medium">ID candidature:</span> {application.id}
                </div>
                <div>
                  <span className="font-medium">ID utilisateur:</span> {application?.user?.id}
                </div>
                {application.appealIds && application.appealIds.length > 0 && (
                  <div>
                    <span className="font-medium">Recours:</span> {application.appealIds.length}
                  </div>
                )}
              </Card>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}