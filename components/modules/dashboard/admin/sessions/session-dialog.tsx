"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { SubmitButton } from "@/components/global";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSessions";
import { Session } from "@/types/session";

interface SessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: Session | null;
}

export function SessionDialog({ open, onOpenChange, session }: Readonly<SessionDialogProps>) {
  const isEdit = !!session;
  const { createSession, updateSession } = useSession({ sessionId: session?.id });
  const [form, setForm] = React.useState({
    name: session?.name || "",
    year: session?.year || "",
    startDate: session?.startDate || "",
    endDate: session?.endDate || "",
    registrationFee: session?.registrationFee?.toString() || "",
  });

  React.useEffect(() => {
    setForm({
      name: session?.name || "",
      year: session?.year || "",
      startDate: session?.startDate || "",
      endDate: session?.endDate || "",
      registrationFee: session?.registrationFee?.toString() || "",
    });
  }, [session]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit && session) {
      updateSession.mutate({ id: session.id, data: { ...form, registrationFee: Number(form.registrationFee) } });
    } else {
      createSession.mutate({ data: { ...form, registrationFee: Number(form.registrationFee) } });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier la session" : "Nouvelle session"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="name" placeholder="Nom" value={form.name} onChange={handleChange} required />
          <Input
            name="year"
            placeholder="Année"
            value={form.year}
            onChange={handleChange}
            required
            maxLength={4}
            inputMode="numeric"
          />
          <span className="text-xs text-muted-foreground">L&apos;année doit être un nombre à 4 chiffres (ex: 2025)</span>
          <Input name="startDate" type="date" placeholder="Début" value={form.startDate} onChange={handleChange} required />
          <Input name="endDate" type="date" placeholder="Fin" value={form.endDate} onChange={handleChange} required />
          <Input name="registrationFee" type="number" placeholder="Frais d'inscription" value={form.registrationFee} onChange={handleChange} required />
          <DialogFooter>
            <SubmitButton
              type="submit"
              loading={createSession.isPending || updateSession.isPending}
              label={isEdit ? "Mettre à jour" : "Créer"}
            />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 