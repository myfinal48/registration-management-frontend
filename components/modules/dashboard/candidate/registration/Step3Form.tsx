"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import type { StepStatus } from "@/types/registration"
import { useSaveStep3, useUpdateStep3, useRegistrationStep } from "@/hooks/useRegistration";
import type { Step3Data } from "@/types";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

const step3Schema = z.object({
  previousSchool: z.string().min(1, "École précédente requise").max(200, "Nom d'école trop long"),
  educationLevel: z.enum([
    "Baccalauréat", "BTS/DUT", "Licence", "Master", "Doctorat", "Autre"
  ], { required_error: "Niveau d'éducation requis" }),
  graduationYear: z.string()
    .regex(/^\d{4}$/, "Année d'obtention invalide (AAAA)")
    .refine((year) => {
      const yearNum = parseInt(year);
      const currentYear = new Date().getFullYear();
      return yearNum >= 1950 && yearNum <= currentYear;
    }, "Année d'obtention invalide"),
  honors: z.enum([
    "Très bien", "Bien", "Assez bien", "Passable", "Sans mention", "Autre"
  ], { required_error: "Mention requise" }),
  diplomaCountry: z.enum([
    "France", "Allemagne", "Espagne", "Italie", "Royaume-Uni", "États-Unis", 
    "Canada", "Belgique", "Suisse", "Pays-Bas", "Portugal", "Maroc", 
    "Algérie", "Tunisie", "Sénégal", "Côte d'Ivoire", "Cameroun", "Autre"
  ], { required_error: "Pays du diplôme requis" }),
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
      } catch (error) {
        console.error('Erreur lors de la transformation des données initiales:', error);
        toast.error('Erreur lors du chargement des données sauvegardées');
      }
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
  const isFormDisabled = form.formState.isSubmitting || saveStep3.isPending || updateStep3.isPending;

  const onSubmit = async (data: Step3FormValues) => {
    const payload: Step3Data = { ...data };
    const mutation = isUpdate ? updateStep3 : saveStep3;
    
    mutation.mutate(payload, {
      onSuccess: () => {
        if (isUpdate) {
          toast.success("Parcours scolaire mis à jour avec succès !");
        } else {
          onComplete();
        }
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || "Une erreur est survenue lors de l'enregistrement.";
        toast.error(errorMessage);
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
                      <Input placeholder="Nom de l'école précédente" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un niveau" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Baccalauréat">Baccalauréat</SelectItem>
                        <SelectItem value="BTS/DUT">BTS/DUT</SelectItem>
                        <SelectItem value="Licence">Licence</SelectItem>
                        <SelectItem value="Master">Master</SelectItem>
                        <SelectItem value="Doctorat">Doctorat</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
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
                      <Input placeholder="2023" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une mention" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Très bien">Très bien</SelectItem>
                        <SelectItem value="Bien">Bien</SelectItem>
                        <SelectItem value="Assez bien">Assez bien</SelectItem>
                        <SelectItem value="Passable">Passable</SelectItem>
                        <SelectItem value="Sans mention">Sans mention</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un pays" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="France">France</SelectItem>
                        <SelectItem value="Allemagne">Allemagne</SelectItem>
                        <SelectItem value="Espagne">Espagne</SelectItem>
                        <SelectItem value="Italie">Italie</SelectItem>
                        <SelectItem value="Royaume-Uni">Royaume-Uni</SelectItem>
                        <SelectItem value="États-Unis">États-Unis</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Belgique">Belgique</SelectItem>
                        <SelectItem value="Suisse">Suisse</SelectItem>
                        <SelectItem value="Pays-Bas">Pays-Bas</SelectItem>
                        <SelectItem value="Portugal">Portugal</SelectItem>
                        <SelectItem value="Maroc">Maroc</SelectItem>
                        <SelectItem value="Algérie">Algérie</SelectItem>
                        <SelectItem value="Tunisie">Tunisie</SelectItem>
                        <SelectItem value="Sénégal">Sénégal</SelectItem>
                        <SelectItem value="Côte d'Ivoire">Côte d'Ivoire</SelectItem>
                        <SelectItem value="Cameroun">Cameroun</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full flex justify-between mt-4">
              <Button type="button" variant="outline" onClick={onPrevious} disabled={isFormDisabled}>
                Précédent
              </Button>
              <Button type="submit" disabled={isFormDisabled}>
                {isFormDisabled ? "Enregistrement..." : isUpdate ? "Mettre à jour" : "Suivant"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
