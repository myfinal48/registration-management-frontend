"use client";
import * as React from "react";

import { useAssignedApplications, useValidateApplication } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { useMajors } from "@/hooks/useMajors";
import { useAllStaff } from "@/hooks/useStaff";
import { AgentApplicationsDataTable } from "./AgentApplicationsDataTable";
import { ApplicationValidationDialog } from "./ApplicationValidationDialog";
import type { Application } from "@/types";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function AgentApplicationsPage() {
  const router = useRouter();
  const { data: applications = [], isLoading } = useAssignedApplications();
  const { data: sessionsData } = useSessions().getSessions;
  const { data: majorsData } = useMajors();
  const { data: usersData } = useAllStaff();

  const { mutate: validateApp } = useValidateApplication();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [action, setAction] = React.useState<"APPROVED" | "REJECTED">("APPROVED");
  const [selectedApp, setSelectedApp] = React.useState<Application | null>(null);

  const handleView = (app: Application) => {
    router.push(`/dashboard/applications/${app.id}`);
  };

  const handleValidate = (app: Application) => {
    setSelectedApp(app);
    setAction("APPROVED");
    setDialogOpen(true);
  };

  const handleReject = (app: Application) => {
    setSelectedApp(app);
    setAction("REJECTED");
    setDialogOpen(true);
  };

  const handleDialogConfirm = (comment?: string) => {
    if (!selectedApp) return;
    validateApp(
      { id: selectedApp.id, status: action, comment },
      {
        onSuccess: () => {
          toast.success(`Candidature ${action === "APPROVED" ? "approuvée" : "rejetée"}`);
        },
      }
    );
    setDialogOpen(false);
  };

  return (
    <div className="container mx-auto py-10">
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
      <ApplicationValidationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        action={action}
        onConfirm={handleDialogConfirm}
      />
    </div>
  );
}