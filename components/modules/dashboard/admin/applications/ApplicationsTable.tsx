"use client";

import * as React from "react";
import { CandidateApplication } from "@/types/application";
import { User } from "@/types/user";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  MoreHorizontal, 
  Eye, 
  UserCheck, 
  RotateCcw, 
  RefreshCw,
  CheckCircle,
  XCircle,
  CreditCard
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useRouter } from "next/navigation";
import { ApplicationActionsDialog } from "./ApplicationActionsDialog";

interface ApplicationsTableProps {
  applications: CandidateApplication[];
  agents: User[];
}

const statusConfig = {
  SUBMITTED: { label: "Soumise", variant: "secondary" as const, color: "bg-blue-100 text-blue-800" },
  IN_PROGRESS: { label: "En cours", variant: "outline" as const, color: "bg-yellow-100 text-yellow-800" },
  APPROVED: { label: "Approuvée", variant: "default" as const, color: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejetée", variant: "destructive" as const, color: "bg-red-100 text-red-800" },
  PAID: { label: "Payée", variant: "default" as const, color: "bg-emerald-100 text-emerald-800" }
};

export function ApplicationsTable({ applications, agents }: Readonly<ApplicationsTableProps>) {
  const router = useRouter();
  const [selectedApplication, setSelectedApplication] = React.useState<CandidateApplication | null>(null);
  const [actionType, setActionType] = React.useState<string>("");

  const handleViewDetails = (application: CandidateApplication) => {
    router.push(`/dashboard/admin/application-detail?id=${application.id}`);
  };

  const handleAction = (application: CandidateApplication, action: string) => {
    setSelectedApplication(application);
    setActionType(action);
  };

  interface Step {
    status: string;
    // add other properties if needed
  }

  const getStepProgress = (steps: Step[]) => {
    if (!steps || steps.length === 0) return { completed: 0, total: 0, percentage: 0 };
    
    const completed = steps.filter(step => step.status === "VALIDATED").length;
    const total = steps.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { completed, total, percentage };
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Candidat</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Progression</TableHead>
              <TableHead>Agent assigné</TableHead>
              <TableHead>Session</TableHead>
              <TableHead>Date soumission</TableHead>
              <TableHead>Filières</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => {
              const progress = getStepProgress(application.steps);
              const statusInfo = statusConfig[application.applicationStatus as keyof typeof statusConfig];
              
              return (
                <TableRow key={application.id}>
                  <TableCell className="font-medium">
                    {application.id}
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {application.user
                          ? `${application.user.firstName ?? ''} ${application.user.lastName ?? ''}`.trim() || 'N/A'
                          : 'N/A'}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {application.user?.email ?? 'N/A'}
                      </span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <Badge 
                      variant={statusInfo?.variant || "outline"}
                      className={statusInfo?.color}
                    >
                      {statusInfo?.label || application.applicationStatus}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{progress.percentage}%</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {progress.completed}/{progress.total} étapes
                      </span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    {application.assignedAgent ? (
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-green-600" />
                        <span className="text-sm">
                          {`${application.assignedAgent.firstName ?? ''} ${application.assignedAgent.lastName ?? ''}`.trim() || 'N/A'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Non assigné</span>
                    )}
                  </TableCell>
                  
                  <TableCell>
                    {application.session ? (
                      <Badge variant="outline">
                        {application.session.name ?? 'N/A'}
                      </Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  
                  <TableCell>
                    {application.submissionDate ? (
                      <span className="text-sm">
                        {format(new Date(application.submissionDate), "dd/MM/yyyy", { locale: fr })}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Non soumise</span>
                    )}
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {application.primaryMajor &&
                        <Badge variant="default" className="text-xs">
                          1. {application.primaryMajor.name ?? 'N/A'}
                        </Badge>
                      }
                      {application.secondaryMajor &&
                        <Badge variant="secondary" className="text-xs">
                          2. {application.secondaryMajor.name ?? 'N/A'}
                        </Badge>
                      }
                      {!application.primaryMajor && !application.secondaryMajor &&
                        <span className="text-sm text-muted-foreground">Non sélectionnées</span>
                      }
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Ouvrir le menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleViewDetails(application)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        
                        {!application.assignedAgent && (
                          <DropdownMenuItem onClick={() => handleAction(application, "assign")}>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Assigner agent
                          </DropdownMenuItem>
                        )}
                        
                        {application.assignedAgent && (
                          <DropdownMenuItem onClick={() => handleAction(application, "reassign")}>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Réassigner agent
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator />
                        
                        {application.applicationStatus === "SUBMITTED" && (
                          <>
                            <DropdownMenuItem onClick={() => handleAction(application, "approve")}>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approuver
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleAction(application, "reject")}>
                              <XCircle className="mr-2 h-4 w-4" />
                              Rejeter
                            </DropdownMenuItem>
                          </>
                        )}
                        
                        {application.applicationStatus === "APPROVED" && (
                          <DropdownMenuItem onClick={() => handleAction(application, "markPaid")}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Marquer comme payée
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator />
                        
                        <DropdownMenuItem onClick={() => handleAction(application, "revert")}>
                          <RotateCcw className="mr-2 h-4 w-4" />
                          Remettre en cours
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem onClick={() => handleAction(application, "resetSteps")}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Réinitialiser étapes
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Dialog pour les actions */}
      {selectedApplication && (
        <ApplicationActionsDialog
          application={selectedApplication}
          actionType={actionType}
          agents={agents}
          open={!!selectedApplication}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedApplication(null);
              setActionType("");
            }
          }}
        />
      )}
    </>
  );
}