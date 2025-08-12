
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, LineChart, PieChart, Loader2, RefreshCw, Download, Eye } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { ExportModal } from "@/components/modules/export/ExportModal";
import { useStatistics } from "@/hooks/useStatistics";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ExportPreviewDialog } from "./ExportPreviewDialog";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export function StatisticsPageModule() {
  const {
    activeSession,
    sessionStats,
    isLoading,
    error,
    refreshStats,
    isRefreshing
  } = useStatistics();

  // Use API data or default values
  const applicationCount = sessionStats?.applicationCount || 0;
  const approvalRate = sessionStats?.approvalRate || 0;
  const paymentRate = sessionStats?.paymentRate || 0;
  const receivedAmount = sessionStats?.receivedAmount || 0;
  const expectedAmount = sessionStats?.expectedAmount || 0;
  const completedPaymentsAmount = sessionStats?.completedPaymentsAmount || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Statistiques</h1>
          <p className="text-muted-foreground">
            Visualisez les statistiques des candidatures et des paiements
          </p>
          {activeSession && (
            <p className="text-sm text-muted-foreground mt-1">
              Session: {activeSession.name} ({activeSession.year})
              {sessionStats?.calculatedDate && (
                <> | Dernière mise à jour: {new Date(sessionStats.calculatedDate).toLocaleString()}</>
              )}
            </p>
          )}
          {error && (
            <Alert variant="destructive" className="mt-2">
              <AlertDescription>
                Impossible de charger les statistiques. Veuillez réessayer.
              </AlertDescription>
            </Alert>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="mr-2 h-4 w-4" />
            Aperçu Exports
          </Button>
          <ExportModal sessions={activeSession ? [activeSession] : []}>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exporter
            </Button>
          </ExportModal>
          <Button
            onClick={() => refreshStats.mutate()}
            disabled={isRefreshing || isLoading}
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
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total des candidatures</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                applicationCount
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Taux d'approbation: {approvalRate.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Taux de paiement</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                `${paymentRate.toFixed(1)}%`
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Paiements reçus / candidatures approuvées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                formatCurrency(completedPaymentsAmount, "XAF")
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {expectedAmount > completedPaymentsAmount ?
                `${formatCurrency(expectedAmount - completedPaymentsAmount, "XAF")} restants` :
                "Tous les paiements sont reçus"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Répartition des candidatures</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {!isLoading && sessionStats ? (
                <Pie
                  data={{
                    labels: ['Approuvées', 'En attente/Rejetées'],
                    datasets: [{
                      data: [
                        sessionStats.approvedApplicationsCount || 0,
                        (sessionStats.applicationCount || 0) - (sessionStats.approvedApplicationsCount || 0)
                      ],
                      backgroundColor: ['#10b981', '#ef4444'],
                      borderWidth: 1
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom'
                      }
                    }
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statut des paiements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {!isLoading && sessionStats ? (
                <Bar
                  data={{
                    labels: ['Complétés', 'En attente'],
                    datasets: [{
                      label: 'Nombre de paiements',
                      data: [
                        sessionStats.completedPaymentsCount || 0,
                        (sessionStats.approvedApplicationsCount || 0) - (sessionStats.completedPaymentsCount || 0)
                      ],
                      backgroundColor: ['#3b82f6', '#f59e0b'],
                      borderWidth: 1
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          stepSize: 1
                        }
                      }
                    }
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
