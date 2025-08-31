"use client"
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSubmitAppeal } from "@/hooks/useAppeal";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import { REGISTRATION_STEPS } from "@/lib/const";
import type { SubmitAppealRequest } from "@/types/appeal";

const appealSchema = z.object({
  reason: z
    .string()
    .min(20, "La raison doit contenir au moins 20 caractères")
    .max(1000, "La raison ne peut pas dépasser 1000 caractères")
    .trim(),
  stepId: z.number().optional(),
  documentIds: z.array(z.number()).optional(),
});

type FormValues = z.infer<typeof appealSchema>;

export function SubmitAppealForm({ applicationId }: Readonly<{ applicationId: number }>) {
  const submitAppeal = useSubmitAppeal();
  const { data: documents } = useApplicationDocuments(applicationId);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(appealSchema),
    defaultValues: {
      reason: "",
      stepId: undefined,
      documentIds: [],
    },
  });

  const handleDocToggle = (docId: number, checked: boolean) => {
    const currentIds = form.getValues("documentIds") || [];
    if (checked) {
      form.setValue("documentIds", [...currentIds, docId]);
    } else {
      form.setValue("documentIds", currentIds.filter(id => id !== docId));
    }
  };

  const onSubmit = (values: FormValues) => {
    const data: SubmitAppealRequest = {
      reason: values.reason,
      stepId: values.stepId,
      documentIds: values.documentIds && values.documentIds.length > 0 ? values.documentIds : undefined,
    };
    
    submitAppeal.mutate(data, {
      onSuccess: () => {
        toast.success("Recours soumis avec succès !");
        form.reset();
      },
      onError: (error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : "Erreur lors de la soumission du recours";
        toast.error(errorMessage);
      },
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-xl mx-auto">
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Motif du recours</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Expliquez pourquoi vous souhaitez faire un recours... (minimum 20 caractères)"
                  rows={4}
                  disabled={submitAppeal.isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="stepId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Étape concernée (optionnel)</FormLabel>
              <Select 
                value={field.value?.toString() || ""} 
                onValueChange={(value) => field.onChange(value ? Number(value) : undefined)}
                disabled={submitAppeal.isPending}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une étape" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="">Aucune</SelectItem>
                  {REGISTRATION_STEPS.map((step) => (
                    <SelectItem key={step.id} value={step.id.toString()}>
                      {step.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
          <FormLabel>Documents concernés (optionnel)</FormLabel>
          <div className="flex flex-col gap-2 mt-2">
            {!documents || documents.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Aucun document disponible</p>
            ) : (
              documents.map((doc) => (
                <label key={doc.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={(form.getValues("documentIds") || []).includes(doc.id)}
                    onCheckedChange={(checked) => handleDocToggle(doc.id, checked as boolean)}
                    disabled={submitAppeal.isPending}
                  />
                  <span className="text-sm">{doc.fileName}</span>
                </label>
              ))
            )}
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button type="submit" disabled={submitAppeal.isPending}>
            {submitAppeal.isPending ? "Envoi..." : "Soumettre le recours"}
          </Button>
        </div>
      </form>
    </Form>
  );
} 