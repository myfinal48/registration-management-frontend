"use client"
import { SubmitAppealForm } from "@/components/modules/dashboard/candidate/home/appeals/SubmitAppealForm";
import { useAppeals } from "@/hooks/useAppeal";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function RecoursListAndForm() {
  const { data: appeals, isLoading } = useAppeals();
  return (
    <>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Liste de mes recours</CardTitle>
          <CardDescription>Suivez ici l&apos;historique et le statut de vos recours.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div>Chargement...</div>
          ) : !appeals || appeals.length === 0 ? (
            <div className="text-gray-500">Aucun recours pour le moment.</div>
          ) : (
            <div className="space-y-4">
              {appeals.map((recours) => (
                <div key={recours.id} className="border rounded p-4 flex flex-col gap-2 bg-white">
                  <div className="flex items-center gap-2">
                    <Badge variant={recours.resolved ? (recours.approved ? "default" : "destructive") : "secondary"}>
                      {recours.resolved ? (recours.approved ? "Accepté" : "Refusé") : "En attente"}
                    </Badge>
                    <span className="text-xs text-gray-500">{new Date(recours.appealDate).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="font-medium">Motif :</span> {recours.reason}
                  </div>
                  {recours.response && (
                    <div>
                      <span className="font-medium">Réponse :</span> {recours.response}
                    </div>
                  )}
                  {recours.responseDate && (
                    <div className="text-xs text-gray-400">Répondu le {new Date(recours.responseDate).toLocaleString()}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Faire un nouveau recours</CardTitle>
        </CardHeader>
        <CardContent>
          <SubmitAppealForm />
        </CardContent>
      </Card>
    </>
  );
}

export default function RecoursPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion de mes recours</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Retrouvez ici l&apos;historique de vos recours et soumettez une nouvelle demande si besoin.
        </p>
      </div>
      <RecoursListAndForm />
    </div>
  );
} 