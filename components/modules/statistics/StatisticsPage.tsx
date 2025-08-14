
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Download, FileSpreadsheet, MoreHorizontal, Users, DollarSign, CheckCircle, Clock, XCircle, AlertCircle, Eye } from "lucide-react";
import { useStatistics } from "@/hooks/useStatistics";
import { formatCurrency, formatDate, DEFAULT_CURRENCY } from "@/lib/utils";
import { ApplicationDetail } from "@/types";
import { ExportPreviewDialog } from "./ExportPreviewDialog";

interface StatisticsPageProps {
  sessionId: number;
}

const STATUS_CONFIG = {
  APPROVED: { variant: "default" as const, className: "bg-green-100 text-green-800", text: "Approuvé", icon: CheckCircle },
  SUBMITTED: { variant: "secondary" as const, className: "bg-blue-100 text-blue-800", text: "Soumis", icon: AlertCircle },
  IN_PROGRESS: { variant: "secondary" as const, className: "bg-yellow-100 text-yellow-800", text: "En cours", icon: Clock },
  REJECTED: { variant: "destructive" as const, className: "bg-red-100 text-red-800", text: "Rejeté", icon: XCircle },
};

const PAYMENT_STATUS_CONFIG = {
  COMPLETED: { variant: "default" as const, className: "bg-green-100 text-green-800", text: "Payé" },
  NOT_PAID: { variant: "secondary" as const, className: "bg-gray-100 text-gray-800", text: "Non payé" },
};

export function StatisticsPage({ sessionId }: StatisticsPageProps) {
  const { getStatisticsDetail, refreshStatistics, exportComplete, exportDetails } = useStatistics({ sessionId });
  const { data: statistics, isLoading, refetch } = getStatisticsDetail;

  const handleRefresh = () => {
    refreshStatistics.mutate(sessionId);
  };

  const handleExport = (type: 'complete' | 'details') => {
    if (type === 'complete') {
      exportComplete.mutate(sessionId);
    } else {
      exportDetails.mutate(sessionId);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Aucune statistique disponible</p>
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Total Candidatures",
      value: statistics.applicationCount,
      description: "Candidatures soumises",
      icon: Users,
    },
    {
      title: "Montant Attendu",
      value: formatCurrency(statistics.expectedAmount, DEFAULT_CURRENCY),
      description: `${statistics.registrationFee} ${DEFAULT_CURRENCY} par candidature`,
      icon: DollarSign,
    },
    {
      title: "Montant Payé",
      value: formatCurrency(statistics.completedPaymentsAmount, DEFAULT_CURRENCY),
      description: `${statistics.completedPaymentsCount} paiements`,
      icon: CheckCircle,
    },
    {
      title: "Taux de Rejet",
      value: `${(statistics.rejectionRate * 100).toFixed(1)}%`,
      description: `${statistics.rejectedApplicationsCount} rejetées`,
      icon: XCircle,
    },
  ];

  const statusCards = [
    {
      title: "Approuvées",
      value: statistics.approvedApplicationsCount,
      color: "text-green-600",
    },
    {
      title: "Soumises",
      value: statistics.submittedApplicationsCount,
      color: "text-blue-600",
    },
    {
      title: "En Cours",
      value: statistics.inProgressApplicationsCount,
      color: "text-yellow-600",
    },
    {
      title: "Rejetées",
      value: statistics.rejectedApplicationsCount,
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Statistiques - {statistics.sessionName}</h1>
          <p className="text-muted-foreground">
            Dernière mise à jour: {formatDate(statistics.calculatedDate)}
          </p>
        </div>
        <div className="flex gap-2">
          <ExportPreviewDialog
            sessionId={sessionId}
            onExport={handleExport}
          />
          <Button
            onClick={() => handleExport('complete')}
            disabled={exportComplete.isPending || exportDetails.isPending}
            variant="outline"
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Complet
          </Button>
          <Button
            onClick={() => handleExport('details')}
            disabled={exportComplete.isPending || exportDetails.isPending}
            variant="outline"
          >
            <Download className="mr-2 h-4 w-4" />
            Export Détaillé
          </Button>
          <Button
            onClick={handleRefresh}
            disabled={refreshStatistics.isPending}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshStatistics.isPending ? 'animate-spin' : ''}`} />
            Rafraîchir
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {statusCards.map((card, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tableau détaillé */}
      <Card>
        <CardHeader>
          <CardTitle>Détails des Candidatures</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidat</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Statut Candidature</TableHead>
                  <TableHead>Date Soumission</TableHead>
                  <TableHead>Statut Paiement</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statistics.applications.map((app: ApplicationDetail) => {
                  const statusConfig = STATUS_CONFIG[app.applicationStatus as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.IN_PROGRESS;
                  const paymentConfig = PAYMENT_STATUS_CONFIG[app.paymentStatus as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.NOT_PAID;

                  return (
                    <TableRow key={app.applicationId}>
                      <TableCell className="font-medium">
                        {app.userFirstName} {app.userLastName}
                      </TableCell>
                      <TableCell>{app.userEmail}</TableCell>
                      <TableCell>
                        <Badge
                          variant={statusConfig.variant}
                          className={statusConfig.className}
                        >
                          {statusConfig.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(app.submissionDate)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={paymentConfig.variant}
                          className={paymentConfig.className}
                        >
                          {paymentConfig.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {app.paymentAmount > 0 ? formatCurrency(app.paymentAmount, DEFAULT_CURRENCY) : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              Voir détails
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              Exporter PDF
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
