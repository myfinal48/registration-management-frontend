
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, Download, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/axios";
import { formatCurrency, DEFAULT_CURRENCY } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { ExportModal } from "@/components/modules/export/ExportModal";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {statisticServices} from "@/services/statisticsService";
import { PaymentHistory } from "./PaymentHistory";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);



export function StatisticsModule() {
  const [sessionStats, setSessionStats] = useState<any>(null);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);

    const sessionResponse = await apiClient.get('/sessions/1');
    const session = sessionResponse.data;
    setActiveSession(session);

    const statsResponse = await apiClient.get(`/stats/${session.id}/detail`);
    const stats = statsResponse.data;

    console.log('StatisticsModule API response:', stats);

    const approvalRate = stats.applicationCount > 0 ? (stats.applicationCount - (stats.rejectionRate * stats.applicationCount / 100)) / stats.applicationCount * 100 : 0;
    const paymentRate = stats.expectedAmount > 0 ? (stats.receivedAmount / stats.expectedAmount) * 100 : 0;

    setSessionStats({
      ...stats,
      approvalRate,
      paymentRate,
      completedPaymentsAmount: stats.receivedAmount,
      approvedApplicationsCount: Math.round(stats.applicationCount * approvalRate / 100),
      completedPaymentsCount: Math.round(stats.receivedAmount / 15000)
    });
    setIsLoading(false);
  };

  const handleRefreshStats = async () => {
    if (!activeSession) return;

    setIsRefreshing(true);
    const refreshResponse = await apiClient.get(`/stats/${activeSession.id}/refresh`);
    const refreshedStats = refreshResponse.data;
    
    // Recalculate derived values
    const approvalRate = refreshedStats.applicationCount > 0 ? (refreshedStats.applicationCount - (refreshedStats.rejectionRate * refreshedStats.applicationCount / 100)) / refreshedStats.applicationCount * 100 : 0;
    const paymentRate = refreshedStats.expectedAmount > 0 ? (refreshedStats.receivedAmount / refreshedStats.expectedAmount) * 100 : 0;
    
    setSessionStats({
      ...refreshedStats,
      approvalRate,
      paymentRate,
      completedPaymentsAmount: refreshedStats.receivedAmount,
      approvedApplicationsCount: Math.round(refreshedStats.applicationCount * approvalRate / 100),
      completedPaymentsCount: Math.round(refreshedStats.receivedAmount / 15000)
    });
    toast.success("Statistiques mises à jour avec succès");
    setIsRefreshing(false);
  };

  const handlePreviewClick = () => {
    setPreviewOpen(true);
  };

  const handleExport = async (type: 'complete' | 'details') => {
    if (!activeSession) return;

    try {
      const blob = type === 'complete'
        ? await statisticServices.exportComplete(activeSession.id)
        : await statisticServices.exportDetails(activeSession.id);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-${type}-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export téléchargé');
      setPreviewOpen(false);
    } catch (error) {
      toast.error('Erreur lors de l\'export');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const applicationCount = sessionStats?.applicationCount || 0;
  const approvalRate = sessionStats?.approvalRate || 0;
  const completedPaymentsAmount = sessionStats?.completedPaymentsAmount || 0;



  return (
    <div>
      <div className="mb-8 flex justify-between items-start">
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
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" onClick={() => handlePreviewClick()}>
                <Eye className="mr-2 h-4 w-4" />
                Aperçu Exports
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Aperçu des Exports Excel</DialogTitle>
              </DialogHeader>

              <Tabs defaultValue="complete" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="complete">Export Complet</TabsTrigger>
                  <TabsTrigger value="details">Export Détaillé</TabsTrigger>
                </TabsList>

                <TabsContent value="complete" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Résumé Statistiques</h3>
                    <Button onClick={() => handleExport('complete')}>
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </Button>
                  </div>

                  {previewLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      Chargement...
                    </div>
                  ) : sessionStats ? (
                    <div className="max-h-[400px] overflow-y-auto">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <p><strong>Session:</strong> {activeSession?.name}</p>
                            <p><strong>Année:</strong> {activeSession?.year}</p>
                            <p><strong>Total Candidatures:</strong> {sessionStats.applicationCount}</p>
                            <p><strong>Montant Attendu:</strong> {formatCurrency(sessionStats.expectedAmount, DEFAULT_CURRENCY)}</p>
                          </div>
                          <div className="space-y-2">
                            <p><strong>Montant Reçu:</strong> {formatCurrency(sessionStats.receivedAmount, DEFAULT_CURRENCY)}</p>
                            <p><strong>Taux d'Approbation:</strong> {sessionStats.approvalRate?.toFixed(1)}%</p>
                            <p><strong>Taux de Paiement:</strong> {sessionStats.paymentRate?.toFixed(1)}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Aucune donnée disponible</p>
                  )}
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Détails des Candidatures</h3>
                    <Button onClick={() => handleExport('details')}>
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                    </Button>
                  </div>

                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Tableau détaillé des candidatures disponible dans l'export Excel</p>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
          <ExportModal sessions={activeSession ? [activeSession] : []}>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exporter
            </Button>
          </ExportModal>
          <Button
            onClick={handleRefreshStats}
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

      <div className="flex flex-wrap justify-center gap-4">
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-2">Nombres de candidatures</CardTitle>
            <p className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                applicationCount
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-2">Taux d'approbation</CardTitle>
            <p className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                `${approvalRate.toFixed(1)}%`
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-2">Montant reçu</CardTitle>
            <p className="text-2xl font-bold">
              {isLoading ? (
                <span className="flex items-center">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Chargement...
                </span>
              ) : (
                formatCurrency(completedPaymentsAmount, DEFAULT_CURRENCY)
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Graphiques</h2>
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

      {/* Historique des paiements */}
      {sessionStats && (
        <div className="mt-8">
          <PaymentHistory statistics={{
            ...sessionStats,
            sessionName: activeSession?.name || '',
            sessionYear: activeSession?.year || '',
            applications: sessionStats.applications || []
          }} />
        </div>
      )}
    </div>
  );
}
