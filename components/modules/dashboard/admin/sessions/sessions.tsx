"use client";

import * as React from "react";
import { useSessions, useSessionsByYear } from "@/hooks/useSessions";
import { Session } from "@/types/session";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { SessionDialog } from "./session-dialog";
import { SessionAlertDialog } from "./session-alert-dialog";
import { Input } from "@/components/ui/input";

export function Sessions() {
  const { getSessions, getActiveSessions } = useSessions();
  const [openDialog, setOpenDialog] = React.useState(false);
  const [editSession, setEditSession] = React.useState<Session | null>(null);
  const [alertSession, setAlertSession] = React.useState<Session | null>(null);
  const [alertAction, setAlertAction] = React.useState<"delete" | null>(null);
  const [activeOnly, setActiveOnly] = React.useState(false);
  const [year, setYear] = React.useState<string>("");
  const { data: sessionsByYear, isLoading: isLoadingByYear } = useSessionsByYear(year);

  let tableData = getSessions.data || [];
  let isLoading = getSessions.isLoading;
  if (activeOnly) {
    tableData = getActiveSessions.data || [];
    isLoading = getActiveSessions.isLoading;
  }
  if (year) {
    tableData = sessionsByYear || [];
    isLoading = isLoadingByYear;
  }

  const handleCreate = () => {
    setEditSession(null);
    setOpenDialog(true);
  };

  const handleEdit = (session: Session) => {
    setEditSession(session);
    setOpenDialog(true);
  };

  const handleDelete = (session: Session) => {
    setAlertSession(session);
    setAlertAction("delete");
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 w-full py-4">
        <h2 className="text-2xl font-bold">Gestion des sessions</h2>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            onClick={() => setActiveOnly((v) => !v)}
            variant={activeOnly ? "default" : "outline"}
            className="w-full sm:w-auto"
          >
            {activeOnly ? "Afficher toutes les sessions" : "Afficher seulement les sessions actives"}
          </Button>
          <Input
            type="number"
            placeholder="Filtrer par année"
            value={year}
            onChange={e => setYear(e.target.value)}
            min={1900}
            max={2100}
            className="w-full sm:w-40"
          />
          <Button onClick={handleCreate} className="w-full sm:w-auto">
            Nouvelle session
          </Button>
        </div>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, onDelete: handleDelete })}
        data={tableData}
        isLoading={isLoading}
      />
      <SessionDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        session={editSession}
      />
      {alertSession && alertAction && (
        <SessionAlertDialog
          open={!!alertSession}
          onOpenChange={(open) => {
            if (!open) {
              setAlertSession(null);
              setAlertAction(null);
            }
          }}
          session={alertSession}
        />
      )}
    </div>
  );
} 