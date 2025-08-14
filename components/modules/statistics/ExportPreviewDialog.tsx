
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Download, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import statisticsService from "@/services/statisticsService";
import { formatCurrency, formatDate, DEFAULT_CURRENCY } from "@/lib/utils";

interface ExportPreviewDialogProps {
  sessionId: number;
  onExport: (type: 'complete' | 'details') => void;
}

export function ExportPreviewDialog({ sessionId, onExport }: ExportPreviewDialogProps) {
  const [open, setOpen] = useState(false);

  const { data: completePreview, isLoading: loadingComplete } = useQuery({
    queryKey: ['export-preview', 'complete', sessionId],
    queryFn: () => statisticsService.previewExportComplete(sessionId),
    enabled: open,
  });

  const { data: detailsPreview, isLoading: loadingDetails } = useQuery({
    queryKey: ['export-preview', 'details', sessionId],
    queryFn: () => statisticsService.previewExportDetails(sessionId),
    enabled: open,
  });

  const handleExportAndClose = (type: 'complete' | 'details') => {
    onExport(type);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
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
              <Button
                onClick={() => handleExportAndClose('complete')}
                disabled={loadingComplete}
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger
              </Button>
            </div>

            {loadingComplete ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Chargement de l'aperçu...
              </div>
            ) : completePreview ? (
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p><strong>Session:</strong> {completePreview.sessionName}</p>
                      <p><strong>Année:</strong> {completePreview.sessionYear}</p>
                      <p><strong>Total Candidatures:</strong> {completePreview.applicationCount}</p>
                      <p><strong>Montant Attendu:</strong> {formatCurrency(completePreview.expectedAmount, DEFAULT_CURRENCY)}</p>
                    </div>
                    <div className="space-y-2">
                      <p><strong>Montant Collecté:</strong> {formatCurrency(completePreview.completedPaymentsAmount, DEFAULT_CURRENCY)}</p>
                      <p><strong>Paiements Complétés:</strong> {completePreview.completedPaymentsCount}</p>
                      <p><strong>Taux de Rejet:</strong> {(completePreview.rejectionRate * 100).toFixed(1)}%</p>
                      <p><strong>Date Calcul:</strong> {formatDate(completePreview.calculatedDate)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <Badge className="bg-green-100 text-green-800">
                      Approuvées: {completePreview.approvedApplicationsCount}
                    </Badge>
                    <Badge className="bg-blue-100 text-blue-800">
                      Soumises: {completePreview.submittedApplicationsCount}
                    </Badge>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      En cours: {completePreview.inProgressApplicationsCount}
                    </Badge>
                    <Badge className="bg-red-100 text-red-800">
                      Rejetées: {completePreview.rejectedApplicationsCount}
                    </Badge>
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground">Aucune donnée disponible</p>
            )}
          </TabsContent>

          <TabsContent value="details" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Détails des Candidatures</h3>
              <Button
                onClick={() => handleExportAndClose('details')}
                disabled={loadingDetails}
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger
              </Button>
            </div>

            {loadingDetails ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Chargement de l'aperçu...
              </div>
            ) : detailsPreview?.applications ? (
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Candidat</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date Soumission</TableHead>
                      <TableHead>Paiement</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detailsPreview.applications.slice(0, 10).map((app: any) => (
                      <TableRow key={app.applicationId}>
                        <TableCell>{app.userFirstName} {app.userLastName}</TableCell>
                        <TableCell>{app.userEmail}</TableCell>
                        <TableCell>
                          <Badge variant={app.applicationStatus === 'APPROVED' ? 'default' : 'secondary'}>
                            {app.applicationStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(app.submissionDate)}</TableCell>
                        <TableCell>
                          {app.paymentAmount > 0 ? formatCurrency(app.paymentAmount, DEFAULT_CURRENCY) : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {detailsPreview.applications.length > 10 && (
                  <p className="text-sm text-muted-foreground mt-2 text-center">
                    ... et {detailsPreview.applications.length - 10} autres candidatures
                  </p>
                )}
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground">Aucune donnée disponible</p>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
