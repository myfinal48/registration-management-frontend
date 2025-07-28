"use client"

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { applicationService } from "@/services/applicationService";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectItem, SelectTrigger, SelectContent } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { CandidateApplication } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Statuts constants pour éviter les requêtes API inutiles
const APPLICATION_STATUSES = ["PENDING", "VALIDATED", "REJECTED", "IN_REVIEW"];

export function AgentValidatedPage() {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce pour la recherche
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Récupère les dossiers avec filtrage et tri côté serveur
  const { 
    data: applications = [], 
    isLoading, 
    error: applicationsError,
    refetch: refetchApplications 
  } = useQuery<CandidateApplication[]>({
    queryKey: ["applications", status, debouncedSearch, sort],
    queryFn: () => applicationService.getAllApplications(status, debouncedSearch, sort),
  });

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy HH:mm", { locale: fr });
    } catch {
      return "Date invalide";
    }
  };

  if (applicationsError) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Traitement de dossier</h1>
        <ErrorMessage 
          message="Impossible de charger les candidatures. Veuillez réessayer."
          onRetry={refetchApplications}
        />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Traitement de dossier</h1>
      <Tabs value={status ?? "ALL"} onValueChange={(v: string) => setStatus(v === "ALL" ? undefined : v)}>
        <TabsList>
          <TabsTrigger value="ALL">Tous</TabsTrigger>
          {APPLICATION_STATUSES.map((s: string) => (
            <TabsTrigger key={s} value={s}>{s}</TabsTrigger>
          ))}
        </TabsList>
        
        <div className="flex gap-4 my-4">
          <Input
            placeholder="Recherche nom, prénom, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-64"
          />
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-32">{sort === "date" ? "Date" : "Nom"}</SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="name">Nom</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <TabsContent value={status ?? "ALL"}>
          {isLoading ? (
            <LoadingSpinner />
          ) : applications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Aucune candidature trouvée
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse bg-white shadow-sm rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900 border-b">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900 border-b">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900 border-b">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900 border-b">Date de soumission</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app: CandidateApplication, index: number) => (
                    <tr key={app.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="py-3 px-4 border-b">
                        {app.user ? `${app.user.lastName} ${app.user.firstName}` : 
                          <span className="text-gray-400 italic">Non renseigné</span>
                        }
                      </td>
                      <td className="py-3 px-4 border-b">
                        {app.user?.email || 
                          <span className="text-gray-400 italic">Non renseigné</span>
                        }
                      </td>
                      <td className="py-3 px-4 border-b">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          app.applicationStatus === 'VALIDATED' ? 'bg-green-100 text-green-800' :
                          app.applicationStatus === 'REJECTED' ? 'bg-red-100 text-red-800' :
                          app.applicationStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {app.applicationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 border-b text-gray-600">
                        {app.submissionDate ? formatDate(app.submissionDate) : 
                          <span className="text-gray-400 italic">Non soumis</span>
                        }
                      </td>
                      <td className="py-3 px-4 border-b">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Voir détail
                          </Button>
                          {app.applicationStatus === 'PENDING' && (
                            <>
                              <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700">
                                Valider
                              </Button>
                              <Button size="sm" variant="destructive">
                                Rejeter
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
} 