"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/useSessions";
import { Session } from "@/types";

interface SessionAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: Session;
}

export function SessionAlertDialog({ open, onOpenChange, session }: Readonly<SessionAlertDialogProps>) {
  const { deleteSession } = useSession({ sessionId: session.id });

  const handleDelete = () => {
    deleteSession.mutate(session.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer la session ?</DialogTitle>
          <DialogDescription>
            Cette action est irréversible. La session et toutes les données associées seront définitivement supprimées.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleDelete} variant="destructive">
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 