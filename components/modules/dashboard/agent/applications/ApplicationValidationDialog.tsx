"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";

import { ApplicationStatus } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: ApplicationStatus.APPROVED | ApplicationStatus.REJECTED;
  onConfirm: (comment?: string) => void;
}

/**
 * Dialog used for validating or rejecting an application. When rejecting, a mandatory comment field
 * is displayed and validated with zod/react-hook-form.
 */
export function ApplicationValidationDialog({ open, onOpenChange, action, onConfirm }: Props) {
  const schema = React.useMemo(
    () =>
      z.object({
        comment: action === ApplicationStatus.REJECTED ? z.string().min(1, "Le motif est requis") : z.string().optional(),
      }),
    [action]
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { comment: "" },
  });

  const handleSubmit = (values: z.infer<typeof schema>) => {
    onConfirm(values.comment || undefined);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {action === ApplicationStatus.APPROVED ? "Confirmer l'approbation" : "Rejeter la candidature"}
          </DialogTitle>
          <DialogDescription>
            {action === ApplicationStatus.APPROVED
              ? "Êtes-vous sûr de vouloir approuver cette candidature ?"
              : "Veuillez préciser le motif du rejet."}
          </DialogDescription>
        </DialogHeader>

        {action === ApplicationStatus.REJECTED && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 py-4">
              <FormField
                control={form.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motif du rejet</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Décrivez la raison du rejet" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
                  Annuler
                </Button>
                <Button type="submit" variant="destructive">
                  Rejeter
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}

        {action === ApplicationStatus.APPROVED && (
          <DialogFooter className="pt-4">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button onClick={() => onConfirm()} variant="default">
              Approuver
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
