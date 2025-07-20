"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSessions";
import { Session } from "@/types";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { SubmitButton } from "@/components/global";

const sessionSchema = z.object({
  name: z.string().min(2, { message: "Le nom est requis." }),
  year: z.string().regex(/^\d{4}$/, { message: "L'année doit être un nombre à 4 chiffres (ex: 2025)" }),
  startDate: z.string().min(1, { message: "La date de début est requise." }),
  endDate: z.string().min(1, { message: "La date de fin est requise." }),
  registrationFee: z.string().min(1, { message: "Le montant est requis." }),
});

type SessionFormValues = z.infer<typeof sessionSchema>;

interface SessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: Session | null;
}

export function SessionDialog({ open, onOpenChange, session }: Readonly<SessionDialogProps>) {
  const isEdit = !!session;
  const { createSession, updateSession } = useSession({ sessionId: session?.id });

  const form = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      name: session?.name || "",
      year: session?.year || "",
      startDate: session?.startDate || "",
      endDate: session?.endDate || "",
      registrationFee: session?.registrationFee?.toString() || "",
    },
  });

  React.useEffect(() => {
    form.reset({
      name: session?.name || "",
      year: session?.year || "",
      startDate: session?.startDate || "",
      endDate: session?.endDate || "",
      registrationFee: session?.registrationFee?.toString() || "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  function onSubmit(values: SessionFormValues) {
    const payload = {
      ...values,
      registrationFee: Number(values.registrationFee),
    };
    if (isEdit && session) {
      updateSession.mutate({ id: session.id, data: payload });
    } else {
      createSession.mutate({ data: payload });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier la session" : "Nouvelle session"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Année</FormLabel>
                  <FormControl>
                    <Input placeholder="Année" maxLength={4} inputMode="numeric" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Début</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fin</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="registrationFee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frais d&apos;inscription</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <SubmitButton
                type="submit"
                loading={createSession.isPending || updateSession.isPending}
                label={isEdit ? "Mettre à jour" : "Créer"}
              />
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
} 