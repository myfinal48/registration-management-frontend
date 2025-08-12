"use client";

import { ExportPanel } from "@/components/modules/export";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RefreshCw, Loader2 } from "lucide-react";

interface Session {
  id: number;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  registrationFee: number;
}

export default function ExportPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);

  const fetchSessions = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/sessions/active');
      setSessions(response.data);

      // Récupérer l'ID de la première session active (s'il y en a une)
      if (response.data && response.data.length > 0) {
        const sessionId = response.data[0].id;
        console.log("Session active trouvée avec ID:", sessionId);
        setActiveSessionId(sessionId);
      } else {
        // Si aucune session active n'est trouvée, utiliser l'ID 1 par défaut
        console.log("Aucune session active trouvée, utilisation de l'ID 1 par défaut");
        setActiveSessionId(1);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      toast.error("Impossible de récupérer les sessions actives");
      // En cas d'erreur, utiliser l'ID 1 par défaut
      setActiveSessionId(1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefreshStats = async () => {
    // Utiliser l'ID de session active ou 1 par défaut
    const sessionId = activeSessionId || 1;
    console.log("Rafraîchissement des statistiques pour la session ID:", sessionId);

    try {
      setIsRefreshing(true);
      const response = await apiClient.get(`/stats/${sessionId}/refresh`);
      toast.success("Statistiques mises à jour avec succès");
      console.log("Statistiques rafraîchies:", response.data);
    } catch (error) {
      console.error("Erreur lors du rafraîchissement des statistiques:", error);
      toast.error("Impossible de rafraîchir les statistiques");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div>
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Exportation des données</h1>
          <p className="text-muted-foreground">
            Exportez les données des candidatures et des paiements au format Excel
          </p>
        </div>
        <Button
          onClick={handleRefreshStats}
          disabled={isRefreshing}
          variant="outline"
          size="sm"
        >
          {isRefreshing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Rafraîchissement...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Rafraîchir les statistiques
            </>
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <ExportPanel sessions={sessions} />
      )}
    </div>
  );
}