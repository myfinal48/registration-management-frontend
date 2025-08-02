"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";
import { useSessions } from "@/hooks/useSessions";
import { useMajors } from "@/hooks/useMajors";
import { StepperRegistration } from "./StepperRegistration";
import { useCreateApplication, useMyApplicationBySession } from "@/hooks/useApplication";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { toast } from "sonner";
import { useState } from "react";
import { GraduationCap } from "lucide-react";

function extractErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: unknown }).response === "object" &&
    (error as { response?: { data?: { message?: string } } }).response?.data?.message
  ) {
    return (error as { response: { data: { message: string } } }).response.data.message;
  }
  return "Erreur lors de la création de la candidature";
}

export function Registration() {
  const { getActiveSessions } = useSessions();
  const sessionData = useSession();
  const { data: majors = [] } = useMajors();
  const [showMajorsModal, setShowMajorsModal] = useState(false);
  
  // Validation sécurisée de sessionId
  const activeSessions = getActiveSessions?.data;
  const sessionId = activeSessions && activeSessions.length > 0 ? Number(activeSessions[0].id) : undefined;
  const userId = sessionData?.data?.user?.id ? Number(sessionData.data.user.id) : undefined;

  const { 
    mutate: createApplication, 
    isPending: isCreatingApplication 
  } = useCreateApplication();

  const { 
    data: myApplication, 
    isLoading: isLoadingActiveApplication,
    error: applicationError,
    refetch: refetchApplication
  } = useMyApplicationBySession(sessionId);


  // Gestion des erreurs de sessions
  if (getActiveSessions?.error) {
    return (
      <ErrorMessage 
        message="Impossible de charger les informations de session. Veuillez réessayer."
        onRetry={() => getActiveSessions.refetch?.()}
      />
    );
  }

  // Gestion des erreurs d'application
  if (applicationError) {
    return (
      <ErrorMessage 
        message="Impossible de charger les informations de candidature. Veuillez réessayer."
        onRetry={refetchApplication}
      />
    );
  }

  // Chargement
  if (isLoadingActiveApplication || getActiveSessions?.isLoading) {
    return <LoadingSpinner />;
  }

  // Aucune session active disponible
  if (!sessionId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Aucune session d&apos;inscription active</h2>
        <p className="text-gray-600 mb-6 max-w-md">
          Aucune session d&apos;inscription n&apos;est actuellement disponible. 
          Veuillez revenir plus tard ou contacter l&apos;administration.
        </p>
      </div>
    );
  }

  if (!myApplication) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <h2 className="text-2xl font-bold mb-6">Aucune candidature trouvée</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
           <Button
            variant="outline"
            onClick={() => setShowMajorsModal(true)}
            className="px-8 py-3 text-lg flex items-center gap-2"
          >
            <GraduationCap className="h-5 w-5" />
            Voir toutes les filières
          </Button>
          <Button
            onClick={() => {
              if (sessionId && userId) {
                createApplication(
                  { sessionId, userId },
                  {
                    onSuccess: () => {
                      refetchApplication();
                    },
                    onError: (error: unknown) => {
                      const errorMessage = extractErrorMessage(error);
                      toast.error(errorMessage);
                    }
                  }
                );
              }
            }}
            disabled={!sessionId || !userId || isCreatingApplication}
            className="px-8 py-3 text-lg"
          >
            {isCreatingApplication ? "Création en cours..." : "Créer ma candidature"}
          </Button>
        </div>
        
        {/* Modal des filières */}
        <Dialog open={showMajorsModal} onOpenChange={setShowMajorsModal}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Filières disponibles
              </DialogTitle>
              <DialogDescription>
                {majors.length} filière(s) disponible(s) pour cette session
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {majors.length > 0 ? (
                <div className="grid gap-4">
                  {majors.map((major) => (
                    <div key={major.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{major.name}</h3>
                          {major.code && (
                            <Badge variant="outline" className="mt-1">
                              {major.code}
                            </Badge>
                          )}
                          {major.description && (
                            <p className="text-sm text-gray-600 mt-2">{major.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Aucune filière disponible pour le moment
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return <StepperRegistration sessionId={sessionId} applicationId={myApplication.id} />;
}
