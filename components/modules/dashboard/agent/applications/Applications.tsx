"use client";
import * as React from "react";
import { ApplicationStatus } from "@/types";

import { useAssignedApplications, useValidateApplication } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { useMajors } from "@/hooks/useMajors";
import { useAllStaff } from "@/hooks/useStaff";
import { AgentApplicationsDataTable } from "./AgentApplicationsDataTable";
import { ApplicationValidationDialog } from "./ApplicationValidationDialog";
import type { Application } from "@/types";
import { useRouter } from "next/navigation";

export function AgentApplicationsPage() {
  const router = useRouter();
  const { data: applications = [], isLoading } = useAssignedApplications();
  const { data: sessionsData } = useSessions().getSessions;
  const { data: majorsData } = useMajors();
  const { data: usersData } = useAllStaff();

  const validateApplicationMutation = useValidateApplication();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [action, setAction] = React.useState<ApplicationStatus.APPROVED | ApplicationStatus.REJECTED >(ApplicationStatus.APPROVED);
  const [selectedApp, setSelectedApp] = React.useState<Application | null>(null);

  const handleView = (app: Application) => {
    router.push(`/dashboard/applications/${app.id}`);
  };

  const handleValidate = (app: Application) => {
    setSelectedApp(app);
    setAction(ApplicationStatus.APPROVED);
    setDialogOpen(true);
  };

  const handleReject = (app: Application) => {
    setSelectedApp(app);
    setAction(ApplicationStatus.REJECTED);
    setDialogOpen(true);
  };

  return (
    <div className="container mx-auto py-10">
      <h2 className="text-2xl font-bold mb-6">Gestion des candidatures</h2>
      <AgentApplicationsDataTable
        data={applications}
        isLoading={isLoading}
        sessions={sessionsData || []}
        majors={majorsData || []}
        users={usersData || []}
        onViewApplication={handleView}
        onApprove={handleValidate}
        onReject={handleReject}
      />
      {selectedApp && (
        <ApplicationValidationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          applicationId={selectedApp.id}
          action={action}
          mutation={validateApplicationMutation}
        />
      )}
    </div>
  );
}