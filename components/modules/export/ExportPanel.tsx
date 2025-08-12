
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useExport } from "@/hooks/useExport";
import { FileSpreadsheet, Download, History, RefreshCw } from "lucide-react";
import { ExportHistoryList } from "./ExportHistoryList";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Session {
  id: number;
  name: string;
  year?: string;
  startDate?: string;
  endDate?: string;
  registrationFee?: number;
}

interface ExportPanelProps {
  sessions: Session[];
}

export function ExportPanel({ sessions }: ExportPanelProps) {
  const [selectedSession, setSelectedSession] = useState<number | string>("");
  const {
    isExporting,
    progress,
    exportHistory,
    exportSessionDetails,
    exportSessionComplete
  } = useExport();

  const handleExportDetails = async () => {
    if (!selectedSession) return;
    await exportSessionDetails(selectedSession);
  };

  const handleExportComplete = async () => {
    if (!selectedSession) return;
    await exportSessionComplete(selectedSession);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="export">
        <TabsList>
          <TabsTrigger value="export">Exporter</TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="export" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Exporter les données</CardTitle>
              <CardDescription>
                Sélectionnez une session et le type de rapport à exporter
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Session</label>
                <Select
                  value={selectedSession}
                  onValueChange={setSelectedSession}
                  disabled={isExporting}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une session" />
                  </SelectTrigger>
                  <SelectContent>
                    {sessions.map((session) => (
                      <SelectItem key={session.id} value={session.id.toString()}>
                        {session.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isExporting && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Téléchargement en cours...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-2 bg-primary transition-all duration-300 ease-in-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
              <Button
                onClick={handleExportDetails}
                disabled={!selectedSession || isExporting}
                className="w-full sm:w-auto"
              >
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Exporter les détails
              </Button>
              <Button
                onClick={handleExportComplete}
                disabled={!selectedSession || isExporting}
                className="w-full sm:w-auto"
              >
                <Download className="mr-2 h-4 w-4" />
                Exporter le rapport complet
              </Button>
            </CardFooter>
          </Card>

          <Alert>
            <RefreshCw className="h-4 w-4" />
            <AlertTitle>Information</AlertTitle>
            <AlertDescription>
              Les rapports exportés contiennent des données sensibles. Assurez-vous de les traiter avec confidentialité.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="history" className="pt-4">
          <ExportHistoryList history={exportHistory} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
