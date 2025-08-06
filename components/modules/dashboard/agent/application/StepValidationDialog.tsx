"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { StepStatus } from "@/types";

const validationSchema = z.object({
  comment: z.string().optional(),
});

const rejectionSchema = z.object({
  comment: z.string().min(1, "Un commentaire est requis pour rejeter une étape"),
});

type ValidationFormData = z.infer<typeof validationSchema>;
type RejectionFormData = z.infer<typeof rejectionSchema>;

interface StepValidationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stepId: number;
  stepNumber: number;
  action: "validate" | "reject";
  onSubmit: (data: { stepId: number; status: string; comment?: string }) => Promise<void>;
}

export function StepValidationDialog({
  open,
  onOpenChange,
  stepId,
  stepNumber,
  action,
  onSubmit: handleSubmit,
}: StepValidationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isValidation = action === "validate";
  const schema = isValidation ? validationSchema : rejectionSchema;

  const form = useForm<ValidationFormData | RejectionFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      comment: "",
    },
  });

  const onSubmit = async (data: ValidationFormData | RejectionFormData) => {
    setIsSubmitting(true);
    try {
      const status = isValidation ? StepStatus.VALIDATED : StepStatus.REJECTED;
      
      await handleSubmit({
        stepId,
        status,
        comment: data.comment || undefined,
      });

      toast.success(
        isValidation
          ? `Étape ${stepNumber} validée avec succès`
          : `Étape ${stepNumber} rejetée avec succès`
      );

      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error("Failed to validate/reject step:", error);
      toast.error(
        isValidation
          ? "Erreur lors de la validation de l'étape"
          : "Erreur lors du rejet de l'étape"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isValidation ? "Valider" : "Rejeter"} l{"'"}étape {stepNumber}
          </DialogTitle>
          <DialogDescription>
            {isValidation
              ? `Êtes-vous sûr de vouloir valider l'étape ${stepNumber} ? Vous pouvez ajouter un commentaire optionnel.`
              : `Êtes-vous sûr de vouloir rejeter l'étape ${stepNumber} ? Un commentaire expliquant la raison du rejet est requis.`}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Commentaire {!isValidation && <span className="text-red-500">*</span>}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        isValidation
                          ? "Commentaire optionnel..."
                          : "Expliquez la raison du rejet..."
                      }
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant={isValidation ? "default" : "destructive"}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "En cours..."
                  : isValidation
                  ? "Valider"
                  : "Rejeter"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
