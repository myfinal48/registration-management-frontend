"use client";

import { useAssignedApplications, useValidateApplication } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { useMajors } from "@/hooks/useMajors";
import { useAllStaff } from "@/hooks/useStaff";
import { AgentApplicationsDataTable } from "./AgentApplicationsDataTable";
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

  const handleView = (app: Application) => {
    router.push(`/dashboard/applications/${app.id}`);
  };

  const handleValidate = (id: number) => {
    validateApp({ id, status: "APPROVED" });
  };

  const handleReject = (id: number) => {
    const comment = window.prompt("Veuillez saisir un motif de rejet:");
    if (!comment) {
      toast.warning("Le motif est requis pour rejeter la candidature");
      return;
    }
    validateApp({ id, status: "REJECTED", comment });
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
    </div>
  );
}