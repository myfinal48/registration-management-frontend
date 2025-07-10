"use client"

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { applicationService } from "@/services/applicationService";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectItem, SelectTrigger, SelectContent } from "@/components/ui/select";
import { Application } from "@/types/registration";

export function AgentValidatedPage() {
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");

  // Récupère dynamiquement les statuts
  const { data: statuses } = useQuery<string[]>({
    queryKey: ["application-statuses"],
    queryFn: applicationService.getApplicationStatuses,
  });

  // Récupère les dossiers selon le statut sélectionné
  const { data: applications = [], isLoading } = useQuery<Application[]>({
    queryKey: ["applications", status],
    queryFn: () => applicationService.getApplications(status),
  });

  // Filtrage recherche et tri côté frontend
  const filtered = useMemo(() => {
    let result = applications as Application[];
    if (search) {
      result = result.filter((app: Application) =>
        app.user.firstName.toLowerCase().includes(search.toLowerCase()) ||
        app.user.lastName.toLowerCase().includes(search.toLowerCase()) ||
        app.user.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (sort === "date") {
      result = result.slice().sort((a: Application, b: Application) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
    } else if (sort === "name") {
      result = result.slice().sort((a: Application, b: Application) => a.user.lastName.localeCompare(b.user.lastName));
    }
    return result;
  }, [applications, search, sort]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Traitement de dossier</h1>
      <Tabs value={status ?? "ALL"} onValueChange={(v: string) => setStatus(v === "ALL" ? undefined : v)}>
        <TabsList>
          <TabsTrigger value="ALL">Tous</TabsTrigger>
          {Array.isArray(statuses) && statuses.map((s: string) => (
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
            <div>Chargement...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app: Application) => (
                  <tr key={app.id}>
                    <td>{app.user ? `${app.user.lastName} ${app.user.firstName}` : '-'}</td>
                    <td>{app.user ? app.user.email : '-'}</td>
                    <td>{app.applicationStatus}</td>
                    <td>{new Date(app.submissionDate).toLocaleDateString()}</td>
                    <td>
                      {/* Bouton pour voir le détail, valider, rejeter, etc. */}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
} 