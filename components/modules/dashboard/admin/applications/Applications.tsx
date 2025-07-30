"use client";

import * as React from "react";
import { useAllApplications, useApplicationStatuses } from "@/hooks/useApplication";
import { useUsers } from "@/hooks/useUsers";
import { CandidateApplication } from "@/types/application";
import { ApplicationsTable } from "./ApplicationsTable";
import { ApplicationsStats } from "./ApplicationsStats";
import { ApplicationsFilters } from "./ApplicationsFilters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { EmptyState } from "@/components/global/empty-state";

export function Applications() {
  const [statusFilter, setStatusFilter] = React.useState<string>("");
  const [searchFilter, setSearchFilter] = React.useState<string>("");
  
  const { data: applications, isLoading, error } = useAllApplications(statusFilter || undefined);
  const { data: statuses, isLoading: isLoadingStatuses } = useApplicationStatuses();
  const { data: agents } = useUsers();

  // Filtrer les applications par recherche
  const filteredApplications = React.useMemo(() => {
    if (!applications) return [];
    
    if (!searchFilter) return applications;
    
    return applications.filter((app) => {
      const searchLower = searchFilter.toLowerCase();
      return (
        app.user.firstName?.toLowerCase().includes(searchLower) ||
        app.user.lastName?.toLowerCase().includes(searchLower) ||
        app.user.email?.toLowerCase().includes(searchLower) ||
        app.id.toString().includes(searchLower)
      );
    });
  }, [applications, searchFilter]);

  // Calculer les statistiques
  const stats = React.useMemo(() => {
    if (!applications) return {};
    
    return applications.reduce((acc, app) => {
      acc[app.applicationStatus] = (acc[app.applicationStatus] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [applications]);

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <EmptyState
            title="Erreur de chargement"
            description="Impossible de charger les candidatures"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestion des candidatures</h1>
          <p className="text-muted-foreground">
            Gérez toutes les candidatures des étudiants
          </p>
        </div>
      </div>

      {/* Statistiques */}
      <ApplicationsStats stats={stats} isLoading={isLoading} />

      {/* Filtres */}
      <ApplicationsFilters
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchFilter={searchFilter}
        onSearchFilterChange={setSearchFilter}
        statuses={statuses || []}
        isLoadingStatuses={isLoadingStatuses}
      />

      {/* Tableau des candidatures */}
      <Card>
        <CardHeader>
          <CardTitle>
            Liste des candidatures ({filteredApplications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : filteredApplications.length === 0 ? (
            <EmptyState
              title="Aucune candidature trouvée"
              description="Aucune candidature ne correspond aux critères de recherche"
            />
          ) : (
            <ApplicationsTable 
              applications={filteredApplications} 
              agents={agents || []}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}