
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Search, MoreHorizontal, Download, FileText, Eye, Filter } from "lucide-react";
import { ApplicationDetail } from "@/types";
import { formatCurrency, formatDate, DEFAULT_CURRENCY } from "@/lib/utils";

interface StatisticsTableProps {
  applications: ApplicationDetail[];
  onExport?: (type: 'pdf' | 'excel') => void;
}

const STATUS_CONFIG = {
  APPROVED: {
    variant: "default" as const,
    className: "bg-green-100 text-green-800 border-green-200",
    text: "Approuvé"
  },
  SUBMITTED: {
    variant: "secondary" as const,
    className: "bg-blue-100 text-blue-800 border-blue-200",
    text: "Soumis"
  },
  IN_PROGRESS: {
    variant: "secondary" as const,
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    text: "En cours"
  },
  REJECTED: {
    variant: "destructive" as const,
    className: "bg-red-100 text-red-800 border-red-200",
    text: "Rejeté"
  },
};

const PAYMENT_STATUS_CONFIG = {
  COMPLETED: {
    variant: "default" as const,
    className: "bg-green-100 text-green-800 border-green-200",
    text: "Payé"
  },
  NOT_PAID: {
    variant: "secondary" as const,
    className: "bg-gray-100 text-gray-800 border-gray-200",
    text: "Non payé"
  },
};

export function StatisticsTable({ applications, onExport }: StatisticsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Filtrage des applications
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.userFirstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userLastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || app.applicationStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (applicationId: number) => {
    // TODO: Implémenter la navigation vers les détails
    console.log("Voir détails:", applicationId);
  };

  const handleExportPDF = (applicationId: number) => {
    // TODO: Implémenter l'export PDF individuel
    console.log("Export PDF:", applicationId);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Détails des Candidatures ({filteredApplications.length})</CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onExport?.('excel')}
            >
              <Download className="mr-2 h-4 w-4" />
              Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onExport?.('pdf')}
            >
              <FileText className="mr-2 h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>

        <Separator />

        {/* Barre de recherche et filtres */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Statut: {statusFilter === "all" ? "Tous" : STATUS_CONFIG[statusFilter as keyof typeof STATUS_CONFIG]?.text}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                Tous les statuts
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("APPROVED")}>
                Approuvé
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("SUBMITTED")}>
                Soumis
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("IN_PROGRESS")}>
                En cours
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("REJECTED")}>
                Rejeté
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Candidat</TableHead>
                <TableHead className="w-[250px]">Email</TableHead>
                <TableHead className="w-[130px]">Statut Candidature</TableHead>
                <TableHead className="w-[130px]">Date Soumission</TableHead>
                <TableHead className="w-[120px]">Statut Paiement</TableHead>
                <TableHead className="w-[120px]">Montant</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {searchTerm || statusFilter !== "all"
                      ? "Aucune candidature ne correspond aux critères de recherche"
                      : "Aucune candidature disponible"
                    }
                  </TableCell>
                </TableRow>
              ) : (
                filteredApplications.map((app) => {
                  const statusConfig = STATUS_CONFIG[app.applicationStatus as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.IN_PROGRESS;
                  const paymentConfig = PAYMENT_STATUS_CONFIG[app.paymentStatus as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.NOT_PAID;

                  return (
                    <TableRow key={app.applicationId} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-medium">
                            {app.userFirstName} {app.userLastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {app.applicationId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{app.userEmail}</div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={statusConfig.variant}
                          className={statusConfig.className}
                        >
                          {statusConfig.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {formatDate(app.submissionDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={paymentConfig.variant}
                          className={paymentConfig.className}
                        >
                          {paymentConfig.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {app.paymentAmount > 0 ? formatCurrency(app.paymentAmount, DEFAULT_CURRENCY) : "-"}
                        </div>
                        {app.paymentDate && (
                          <div className="text-xs text-muted-foreground">
                            {formatDate(app.paymentDate)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetails(app.applicationId)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Voir détails
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleExportPDF(app.applicationId)}>
                              <FileText className="mr-2 h-4 w-4" />
                              Exporter PDF
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
