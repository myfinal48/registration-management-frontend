"use client";

import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useSessions } from "@/hooks/useSessions";
import { StepperRegistration } from "./StepperRegistration";
import { useCreateApplication, useMyApplicationBySession } from "@/hooks/useApplication";


export function Registration() {

  const { getActiveSessions } = useSessions();
  const sessionId = getActiveSessions?.data?.[0]?.id as number;
  const sessionData = useSession();
  const userId = sessionData?.data?.user?.id;

  const { mutate: createApplication, isPending: isCreatingApplication } = useCreateApplication();

  const { data: myApplication, isLoading: isLoadingActiveApplication } = useMyApplicationBySession(sessionId);


  if (isLoadingActiveApplication || !sessionId) {
    return <div>Chargement...</div>; // Affiche un message de chargement tant que la session ou la candidature charge
  }

  if (!myApplication) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h2 className="text-2xl font-bold mb-6">Aucune candidature trouvée</h2>
        <Button
          onClick={() => {
            if (sessionId && userId) {
              createApplication({ sessionId, userId: parseInt(userId, 10) });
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

  const renderWizard = () => (
    <StepperRegistration sessionId={sessionId} applicationId={myApplication?.id} />
  );

  return renderWizard();
}
