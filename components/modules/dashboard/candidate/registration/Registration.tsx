"use client";

import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useSessions } from "@/hooks/useSessions";
import { StepperRegistration } from "./StepperRegistration";
import { useCreateApplication, useMyApplicationBySession } from "@/hooks/useApplication";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { toast } from "sonner";

export function Registration() {
  const { getActiveSessions } = useSessions();
  const sessionData = useSession();
  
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
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Aucune session d'inscription active</h2>
        <p className="text-gray-600 mb-6 max-w-md">
          Aucune session d'inscription n'est actuellement disponible. 
          Veuillez revenir plus tard ou contacter l'administration.
        </p>
      </div>
    );
  }

  if (!myApplication) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h2 className="text-2xl font-bold mb-6">Aucune candidature trouvée</h2>
        <Button
          onClick={() => {
            if (sessionId && userId) {
              createApplication(
                { sessionId, userId },
                {
                  onError: (error: any) => {
                    const errorMessage = error?.response?.data?.message || "Erreur lors de la création de la candidature";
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
    );
  }

  return <StepperRegistration sessionId={sessionId} applicationId={myApplication.id} />;
}
