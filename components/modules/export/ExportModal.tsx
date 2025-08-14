
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useExport } from "@/hooks/useExport";
import { FileSpreadsheet, Download, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Session {
  id: number;
  name: string;
  year?: string;
}

interface ExportModalProps {
  sessions: Session[];
  children: React.ReactNode;
}

export function ExportModal({ sessions, children }: ExportModalProps) {
  const [selectedSession, setSelectedSession] = useState<number | string>("");
  const [open, setOpen] = useState(false);
  const {
    exportSessionDetails,
    exportSessionComplete,
    progress,
    isExporting
  } = useExport({ sessionId: Number(selectedSession) });

  const handleExportDetails = async () => {
    if (!selectedSession) return;
    exportSessionDetails.mutate(Number(selectedSession));
    setOpen(false);
  };

  const handleExportComplete = async () => {
    if (!selectedSession) return;
    exportSessionComplete.mutate(Number(selectedSession));
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Exporter les données</DialogTitle>
          <DialogDescription>
            Sélectionnez une session et le type de rapport à exporter
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="session" className="w-full">
          <TabsList className="grid w-full grid-cols-1">
            <TabsTrigger value="session">Sélection de session</TabsTrigger>
          </TabsList>

          <TabsContent value="session" className="space-y-4">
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
                      {session.name} {session.year && `(${session.year})`}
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

            <div className="flex flex-col space-y-2">
              <Button
                onClick={handleExportDetails}
                disabled={!selectedSession || isExporting}
                className="w-full"
              >
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Exporter les détails (Excel)
              </Button>
              <Button
                onClick={handleExportComplete}
                disabled={!selectedSession || isExporting}
                className="w-full"
                variant="outline"
              >
                <FileText className="mr-2 h-4 w-4" />
                Exporter le rapport complet (PDF)
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
