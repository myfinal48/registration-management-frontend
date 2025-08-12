
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExportHistoryItem } from "@/services/exportService";
// Fonction simple pour formater la date sans dépendance externe
function formatDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "il y a quelques secondes";
  if (diffMins < 60) return `il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 30) return `il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;

  // Format simple pour les dates plus anciennes
  return date.toLocaleDateString('fr-FR');
}
import { FileSpreadsheet, RefreshCw, AlertCircle, Check } from "lucide-react";
import { useExport } from "@/hooks/useExport";

interface ExportHistoryListProps {
  history: ExportHistoryItem[];
}

export function ExportHistoryList({ history }: ExportHistoryListProps) {
  const { clearHistory } = useExport();

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historique des exportations</CardTitle>
          <CardDescription>Aucune exportation récente</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8 text-muted-foreground">
          Les exportations que vous effectuerez apparaîtront ici.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Historique des exportations</CardTitle>
          <CardDescription>Vos 10 dernières exportations</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={clearHistory}>
          Effacer l'historique
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 border rounded-md"
            >
              <div className="flex items-center space-x-3">
                <div className="bg-muted p-2 rounded-md">
                  <FileSpreadsheet className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{item.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(item.timestamp)}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                {item.status === "success" ? (
                  <div className="flex items-center text-green-600">
                    <Check className="h-4 w-4 mr-1" />
                    <span className="text-xs">Succès</span>
                  </div>
                ) : (
                  <div className="flex items-center text-red-600">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    <span className="text-xs">Échec</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
