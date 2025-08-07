"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/global";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ApplicationStatus, ApplicationValidationDTO } from "@/types";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { UseMutationResult } from "@tanstack/react-query";
import { AxiosError } from "axios";
import * as React from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationId: number;
  action: ApplicationStatus.APPROVED | ApplicationStatus.REJECTED;
  mutation: UseMutationResult<
    string,
    AxiosError<{ message?: string } | undefined>,
    ApplicationValidationDTO,
    unknown
  >;
}

export function ApplicationValidationDialog({ open, onOpenChange, applicationId, action, mutation }: Props) {
  const dynamicSchema = React.useMemo(
    () =>
      z.object({
        comment:
          action === ApplicationStatus.REJECTED
            ? z.string().min(1, "Le motif est requis pour un rejet.")
            : z.string().optional(),
      }),
    [action]
  );

  const form = useForm<z.infer<typeof dynamicSchema>>({
    resolver: zodResolver(dynamicSchema),
    defaultValues: {
      comment: "",
    },
  });

  React.useEffect(() => {
    form.reset();
  }, [open, action, form]);

  async function onSubmit(values: z.infer<typeof dynamicSchema>) {
    try {
      await mutation.mutateAsync({
        id: applicationId,
        status: action,
        comment: values.comment,
      });
      toast.success(`Candidature ${action === ApplicationStatus.APPROVED ? "approuvée" : "rejetée"} avec succès.`);
      onOpenChange(false);
    } catch (error) {
      console.error("Validation failed:", error);
      toast.error("Une erreur est survenue lors de la validation.");
    }
  }

  const title = action === ApplicationStatus.APPROVED ? "Approuver la candidature" : "Rejeter la candidature";
  const description = `Vous êtes sur le point de ${action === ApplicationStatus.APPROVED ? "approuver" : "rejeter"} cette candidature.`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commentaire</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        action === ApplicationStatus.REJECTED
                          ? "Motif du rejet (obligatoire)"
                          : "Commentaire (optionnel)"
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <SubmitButton
                loading={mutation.isPending}
                label="Confirmer"
                loadingText="Confirmation..."
              />
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
