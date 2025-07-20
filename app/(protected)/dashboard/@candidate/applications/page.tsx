"use client"
import { useMyApplications, useCreateAndSubmitApplication } from "@/hooks/useApplication";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";


function ApplicationsListAndForm() {
  const { data: applications, isLoading } = useMyApplications();
  const createMutation = useCreateAndSubmitApplication();
  const router = useRouter();
  // À adapter dynamiquement si besoin
  const sessionId = 1;
  const majorId = 1;
  const userId = 1; // À remplacer par l’ID utilisateur réel

  // Détection d’un dossier ou d’une étape rejetée
  const hasRejected =
    applications && applications.some(
      (app) => app.applicationStatus === "REJECTED" || (app.steps && app.steps.some((step) => step.status === "REJECTED"))
    );

  // Handler pour créer une candidature et rediriger
  const handleNewApplication = () => {
    createMutation.mutate(
      {
        sessionId,
        userId,
        majorId,
        stepIds: [1, 2, 3],
      },
      {
        onSuccess: () => {
          router.push("/dashboard/registration");
        },
      }
    );
  };

  return (
    <>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Liste de mes candidatures</CardTitle>
          <CardDescription>Consultez ici l&apos;historique de vos candidatures.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div>Chargement...</div>
          ) : !applications || applications.length === 0 ? (
            <div className="text-gray-500">Aucune candidature pour le moment.</div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app.id} className="border rounded p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={app.applicationStatus === "SUBMITTED" ? "default" : app.applicationStatus === "REJECTED" ? "destructive" : "secondary"}>
                      {app.applicationStatus}
                    </Badge>
                    <span className="text-xs text-gray-500">{
                      app.submissionDate && !isNaN(new Date(app.submissionDate).getTime())
                        ? new Date(app.submissionDate).toLocaleString()
                        : "-"
                    }</span>
                  </div>
                  <div>
                    <span className="font-medium">Filière :</span> {app.primaryMajor?.name || "-"}
                  </div>
                  <div>
                    <span className="font-medium">Statut :</span> {app.applicationStatus}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Afficher le bouton seulement si une candidature ou une étape est rejetée */}
      {hasRejected && (
        <div className="flex justify-end mb-4">
          <Button onClick={handleNewApplication} variant="outline" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Création..." : "Nouvelle candidature"}
          </Button>
        </div>
      )}
    </>
  );
}

export default function ApplicationsPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Gestion de mes candidatures</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Retrouvez ici l&apos;historique de vos candidatures et soumettez une nouvelle demande si besoin.
        </p>
      </div>
      <ApplicationsListAndForm />
    </div>
  );
} 