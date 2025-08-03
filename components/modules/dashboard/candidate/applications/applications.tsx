"use client";

import { useMyApplications } from "@/hooks/useApplication";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Calendar, User, BookOpen, FileText, Clock } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { EmptyState } from "@/components/global/empty-state";
import { useRouter } from "next/navigation";

export function Applications() {
  const { data: applications, isLoading, error, refetch } = useMyApplications();
  const router = useRouter();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <ErrorMessage 
        message="Impossible de charger vos candidatures. Veuillez réessayer."
        onRetry={refetch}
      />
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="Aucune candidature trouvée"
        description="Vous n'avez pas encore créé de candidature. Commencez par créer votre première candidature."
        action={{
          label: "Créer une candidature",
          onClick: () => router.push('/dashboard/registration')
        }}
      />
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'PAID':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
        return 'Soumise';
      case 'IN_PROGRESS':
        return 'En cours';
      case 'APPROVED':
        return 'Approuvée';
      case 'REJECTED':
        return 'Rejetée';
      case 'PAID':
        return 'Payée';
      default:
        return status;
    }
  };

  const getStepStatusLabel = (status: string) => {
    switch (status) {
      case 'VALIDATED':
        return 'Validée';
      case 'IN_PROGRESS':
        return 'En cours';
      case 'NOT_STARTED':
        return 'Non commencée';
      default:
        return status;
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'VALIDATED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'IN_PROGRESS':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'NOT_STARTED':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  interface ApplicationStep {
    stepNumber: number;
    status: string;
    // add other properties if needed
  }

  const calculateProgress = (steps: ApplicationStep[] = []): number => {
    if (!steps || steps.length === 0) {
      return 0;
    }
    const completedSteps = steps.filter((step) => step.status === 'COMPLETED').length;
    return (completedSteps / steps.length) * 100;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mes Candidatures</h2>
          <p className="text-gray-600 mt-1">Suivez l&apos;état de vos candidatures</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {applications.length} candidature{applications.length > 1 ? 's' : ''}
        </Badge>
      </div>

      <div className="grid gap-6">
        {applications.map((application) => {
          const progress = calculateProgress(application.steps || []);
          
          return (
            <Card key={application.id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      Candidature {application.id}
                    </CardTitle>
                    {application.session && (
                      <p className="text-sm text-gray-600 mt-1">
                        Session: {application.session.name}
                      </p>
                    )}
                  </div>
                  <Badge className={getStatusColor(application.applicationStatus)}>
                    {getStatusLabel(application.applicationStatus)}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Informations principales */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {application.primaryMajor && (
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Filière principale</p>
                        <p className="text-sm text-gray-600">{application.primaryMajor.name}</p>
                      </div>
                    </div>
                  )}

                  {application.secondaryMajor && (
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Filière secondaire</p>
                        <p className="text-sm text-gray-600">{application.secondaryMajor.name}</p>
                      </div>
                    </div>
                  )}

                  {application.assignedAgent && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Agent assigné</p>
                        <p className="text-sm text-gray-600">
                          {application.assignedAgent.firstName} {application.assignedAgent.lastName}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Date de soumission */}
                {application.submissionDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      Soumise le {new Date(application.submissionDate).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                )}

                {/* Progression des étapes */}
                {application.steps && application.steps.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-900">Progression des étapes</h4>
                      <Badge variant="outline" className="text-xs">
                        {progress}% complété
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {application.steps.map((step) => (
                        <div key={step.stepNumber} className="text-center">
                          <div className={`p-2 rounded-lg border text-xs ${getStepStatusColor(step.status)}`}>
                            <div className="font-medium">Étape {step.stepNumber}</div>
                            <div className="mt-1">{getStepStatusLabel(step.status)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => router.push(`/dashboard/registration`)}
                    className="flex items-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Continuer ma candidature
                  </Button>
                  
                  {application.applicationStatus === 'APPROVED' && (
                    <Button 
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Clock className="h-4 w-4" />
                      Procéder au paiement
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
