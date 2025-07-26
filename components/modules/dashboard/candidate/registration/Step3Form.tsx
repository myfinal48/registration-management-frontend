"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import type { StepStatus } from "@/types/registration"
import { useSaveStep3, useUpdateStep3, useRegistrationStep } from "@/hooks/useRegistration";
import type { Step3Data } from "@/types";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

const step3Schema = z.object({
  previousSchool: z.string().min(1, "École précédente requise"),
  educationLevel: z.string().min(1, "Niveau d'éducation requis"),
  graduationYear: z.string().min(1, "Année d'obtention requise"),
  honors: z.string().min(1, "Mention requise"),
  diplomaCountry: z.string().min(1, "Pays du diplôme requis"),
})

type Step3FormValues = z.infer<typeof step3Schema>

export interface Step3FormProps {
  onComplete: () => void
  onPrevious: () => void
  status: StepStatus | null
}

export function Step3Form({ onComplete, onPrevious, status }: Readonly<Step3FormProps>) {
  const { data: stepData, isLoading } = useRegistrationStep(3);

  const initialData: Partial<Step3FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        return stepData.dataObject as Step3Data;
      } catch {}
    }
    return undefined;
  }, [stepData]);
  const form = useForm<Step3FormValues>({
    resolver: zodResolver(step3Schema),
    defaultValues: initialData || {
      previousSchool: "",
      educationLevel: "",
      graduationYear: "",
      honors: "",
      diplomaCountry: "",
    },
    mode: "onTouched"
  })

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const saveStep3 = useSaveStep3();
  const updateStep3 = useUpdateStep3();
  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

  const onSubmit = async (data: Step3FormValues) => {
    const payload: Step3Data = { ...data };
    const mutation = isUpdate ? updateStep3 : saveStep3;
    mutation.mutate(payload, {
      onSuccess: onComplete,
    });
  }

  const handleUpdate = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      toast.error("Veuillez corriger les erreurs dans le formulaire.");
      return;
    }
    const data = form.getValues();
    const payload: Step3Data = { ...data };

    updateStep3.mutate(payload, {
      onSuccess: () => {
        toast.success("Parcours scolaire mis à jour avec succès !");
      },
      onError: () => {
        toast.error("Une erreur est survenue lors de la mise à jour.");
      }
    });
  };

  if (isLoading) {
    return <LoadingContent />;
  }

  return (
    <Card className="w-full max-w-6xl mx-auto relative">
      <CardHeader>
        <CardTitle>Étape 3: Parcours scolaire</CardTitle>
        <CardDescription>Renseignez les informations sur votre parcours académique</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-row flex-wrap gap-6 items-start">
            <div className="flex flex-col gap-6 min-w-[250px] flex-1">
              <FormField
                control={form.control}
                name="previousSchool"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>École précédente *</FormLabel>
                    <FormControl>
                      <Input placeholder="Nom de l'école précédente" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="educationLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Niveau d&apos;éducation *</FormLabel>
                    <FormControl>
                      <Input placeholder="Licence, Master, etc." {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="graduationYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Année d&apos;obtention *</FormLabel>
                    <FormControl>
                      <Input placeholder="2023" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col gap-6 min-w-[250px] flex-1">
              <FormField
                control={form.control}
                name="honors"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mention *</FormLabel>
                    <FormControl>
                      <Input placeholder="Très bien, Bien, etc." {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="diplomaCountry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pays du diplôme *</FormLabel>
                    <FormControl>
                      <Input placeholder="Pays du diplôme" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full flex justify-between mt-4">
              <Button type="button" variant="outline" onClick={onPrevious}>
                Précédent
              </Button>
              <div className="flex gap-4">
                {isUpdate && (
                  <Button type="button" variant="secondary" onClick={handleUpdate} disabled={updateStep3.isPending}>
                    {updateStep3.isPending ? "Mise à jour..." : "Mettre à jour"}
                  </Button>
                )}
                <Button type="submit" disabled={saveStep3.isPending || updateStep3.isPending}>
                  {saveStep3.isPending || updateStep3.isPending ? "Enregistrement..." : "Suivant"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
