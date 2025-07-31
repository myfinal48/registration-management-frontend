"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ApplicationsFiltersProps {
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  searchFilter: string;
  onSearchFilterChange: (search: string) => void;
  statuses: string[];
  isLoadingStatuses: boolean;
}

// Ce dictionnaire est la source unique pour les libellés des statuts
const statusLabels: Record<string, string> = {
  SUBMITTED: "Soumises",
  IN_PROGRESS: "En cours",
  APPROVED: "Approuvées",
  REJECTED: "Rejetées",
  PAID: "Payées"
};

export function ApplicationsFilters({
                                      statusFilter,
                                      onStatusFilterChange,
                                      searchFilter,
                                      onSearchFilterChange,
                                      // Les props sont maintenant utilisées
                                      statuses,
                                      isLoadingStatuses,
                                    }: Readonly<ApplicationsFiltersProps>) {
  const hasActiveFilters = (statusFilter && statusFilter !== "all") || searchFilter;

  const clearFilters = () => {
    onStatusFilterChange("all");
    onSearchFilterChange("");
  };

  return (
      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-muted/50 rounded-lg">
        {/* Recherche */}
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
              placeholder="Rechercher par nom, email ou ID..."
              value={searchFilter}
              onChange={(e) => onSearchFilterChange(e.target.value)}
              className="pl-10"
          />
        </div>

        {/* Filtre par statut (maintenant dynamique) */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={onStatusFilterChange} disabled={isLoadingStatuses}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrer par statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les candidats</SelectItem>
              {isLoadingStatuses ? (
                  <SelectItem value="loading" disabled>Chargement...</SelectItem>
              ) : (
                  statuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {statusLabels[status] || status}
                      </SelectItem>
                  ))
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Bouton pour effacer les filtres */}
        {hasActiveFilters && (
            <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Effacer
            </Button>
        )}

        {/* Affichage des filtres actifs (pas de changement ici) */}
        {hasActiveFilters && (
            <div className="flex items-center gap-2 flex-wrap mt-4 sm:mt-0">
              {statusFilter && statusFilter !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Statut: {statusLabels[statusFilter] || statusFilter}
                    <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => onStatusFilterChange("all")}
                    />
                  </Badge>
              )}
              {searchFilter && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Recherche: {searchFilter}
                    <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => onSearchFilterChange("")}
                    />
                  </Badge>
              )}
            </div>
        )}
      </div>
  );
}