"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { StepStatus } from "@/types/registration"
import { useSaveStep3, useUpdateStep, useRegistrationStep } from "@/hooks/useRegistration";
import { useMyApplicationBySession } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { HttpStatus, isHttpError } from "@/lib/http-status";
import type { Step3Data } from "@/types/registration";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Edit, ChevronRight, ChevronLeft } from "lucide-react";

const diplomaCountries = [
  "Cameroun", "Tchad", "Centre-Afrique", "Guinée", "Gabon", "RDC",
  "Libéria", "Sao-tomé", "Nigéria", "Gunée-Equatoriale", "Congo", "Comore",
  "Maroc", "Algérie", "Tunisie", "Sénégal", "Côte d'Ivoire", "Autre"
] as const;

const step3Schema = z.object({
  previousSchool: z.string().min(1, "École précédente requise").max(200, "Nom d'école trop long"),
  educationLevel: z.enum([
    "Baccalauréat", "BTS/DUT", "Licence", "Master", "Doctorat", "Autre"
  ]),
  graduationYear: z.string()
    .regex(/^\d{4}$/, "Année d'obtention invalide (AAAA)")
    .refine((year) => {
      const yearNum = parseInt(year);
      const currentYear = new Date().getFullYear();
      return yearNum >= 1950 && yearNum <= currentYear;
    }, "Année d'obtention invalide"),
  honors: z.enum([
    "Très bien", "Bien", "Assez bien", "Passable", "Sans mention", "Autre"
  ]),
  diplomaCountry: z.enum(diplomaCountries),
})

type Step3FormValues = Step3Data;

export interface Step3FormProps {
  onComplete: () => void
  onPrevious: () => void
  status: StepStatus | null
}

// Helper pour extraire le message d'erreur de manière type-safe
function extractErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: unknown }).response === "object" &&
    (error as { response?: { data?: { message?: string } } }).response?.data?.message
  ) {
    return (error as { response: { data: { message: string } } }).response.data.message;
  }
  return "Une erreur est survenue lors de l'enregistrement.";
}

export function Step3Form({ onComplete, onPrevious }: Readonly<Step3FormProps>) {
  const { data: stepData, isLoading } = useRegistrationStep(3);
  const isStepRejected = stepData?.status === 'REJECTED';

  // Forcer le mode édition si l'étape est refusée, sinon commencer en mode non-édition
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (isStepRejected) {
      setIsEditMode(true);
    }
  }, [isStepRejected]);

  const initialData: Partial<Step3FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        const data = stepData.dataObject as Step3Data;
        return {
          ...data,
          diplomaCountry: (diplomaCountries as readonly string[]).includes(data.diplomaCountry)
            ? (data.diplomaCountry as Step3FormValues["diplomaCountry"])
            : "Autre",
        };
      } catch (error) {
        console.error('Erreur lors de la transformation des données initiales:', error as Error);
        toast.error('Erreur lors du chargement des données sauvegardées');
      }
    }
    return undefined;
  }, [stepData]);
  const form = useForm<Step3FormValues>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      previousSchool: "",
      educationLevel: "Baccalauréat",
      graduationYear: "",
      honors: "Sans mention",
      diplomaCountry: "Cameroun",
    },
    mode: "onTouched"
  })

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
      setIsEditMode(false);
    } else {
      setIsEditMode(true);
    }
  }, [initialData, form]);

  const saveStep3 = useSaveStep3();
  const updateStep = useUpdateStep(3);

  const isUpdate = Boolean(stepData && stepData.dataObject);
  

  const { getActiveSessions } = useSessions();
  const activeSession = getActiveSessions?.data?.[0];
  const { data: applicationData } = useMyApplicationBySession(activeSession?.id);
  const canModifySteps = !applicationData || 
                        applicationData.applicationStatus === 'IN_PROGRESS' || 
                        applicationData.applicationStatus === 'REJECTED' ||
                        isStepRejected;
  
  const { isSubmitting, isDirty } = form.formState;
  const isMutationPending = saveStep3.isPending || updateStep.isPending;

  const isFormDisabled = isSubmitting || isMutationPending || !canModifySteps || (!isEditMode && isUpdate);
  const isSubmitDisabled = isFormDisabled || (isUpdate && !isDirty);

  const onSubmit = async (data: Step3FormValues) => {
    const payload: Step3Data = { ...data };
    const mutation = isUpdate ? updateStep : saveStep3;
    
    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(isUpdate ? "Parcours scolaire mis à jour avec succès !" : "Parcours scolaire enregistré !");
        onComplete();
      },
      onError: (error: unknown) => handleStepError(error, isUpdate, payload)
    });
  };

  const handleStepError = (error: unknown, wasUpdate: boolean, payload: Step3Data) => {
    if (wasUpdate) {
      handleUpdateError(error, payload);
    } else {
      handleCreateError(error, payload);
    }
  };

  const handleUpdateError = (error: unknown, payload: Step3Data) => {
    saveStep3.mutate(payload, {
      onSuccess: () => {
        toast.success("Parcours scolaire enregistré !");
        onComplete();
      },
      onError: (createError: unknown) => {
        if (isHttpError(createError, HttpStatus.CONFLICT)) {
          retryWithUpdate(payload);
        } else {
          const errorMessage = extractErrorMessage(createError);
          toast.error(errorMessage);
        }
      }
    });
  };

  const handleCreateError = (error: unknown, payload: Step3Data) => {
    if (isHttpError(error, HttpStatus.CONFLICT)) {
      retryWithUpdate(payload);
    } else {
      const errorMessage = extractErrorMessage(error);
      toast.error(errorMessage);
    }
  };

  const retryWithUpdate = (payload: Step3Data) => {
    updateStep.mutate(payload, {
      onSuccess: () => {
        toast.success("Parcours scolaire mis à jour avec succès !");
        onComplete();
      },
      onError: (updateError: unknown) => {
        const errorMessage = extractErrorMessage(updateError);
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
        <CardDescription>
          Renseignez les informations sur votre parcours académique
          {!canModifySteps && applicationData && (
            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              ⚠️ Cette étape ne peut plus être modifiée car votre candidature a été soumise (statut: {applicationData.applicationStatus})
            </div>
          )}
        </CardDescription>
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
                         <SelectItem value="Cameroun">Cameroun</SelectItem>
                        <SelectItem value="Tchad">Tchad</SelectItem>
                        <SelectItem value="Centre-Afrique">Centre Afrique</SelectItem>
                        <SelectItem value="Guinée">Guinée</SelectItem>
                        <SelectItem value="Gabon">Gabon</SelectItem>
                        <SelectItem value="RDC">RDC</SelectItem>
                        <SelectItem value="Libéria">Liberia</SelectItem>
                        <SelectItem value="Sao-tomé">Sao tomé</SelectItem>
                        <SelectItem value="Nigéria">Nigéria</SelectItem>
                        <SelectItem value="Gunée-Equatoriale">Gunée Equatoriale</SelectItem>
                        <SelectItem value="Congo">Congo</SelectItem>
                        <SelectItem value="Comore">Comore</SelectItem>
                        <SelectItem value="Maroc">Maroc</SelectItem>
                        <SelectItem value="Algérie">Algérie</SelectItem>
                        <SelectItem value="Tunisie">Tunisie</SelectItem>
                        <SelectItem value="Sénégal">Sénégal</SelectItem>
                        <SelectItem value="Côte d'Ivoire">Côte d&apos;Ivoire</SelectItem>
                        <SelectItem value="Autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full flex justify-between mt-4">
              {/* Mode lecture avec données existantes */}
              {!isEditMode && isUpdate && (
                <>
                  <Button type="button" variant="outline" onClick={onPrevious}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Précédent
                  </Button>
                  <div className="flex gap-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsEditMode(true)}
                      disabled={!canModifySteps}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                    <Button type="button" onClick={onComplete}>
                      <ChevronRight className="mr-2 h-4 w-4" />
                      Suivant
                    </Button>
                  </div>
                </>
              )}
              
              {/* Mode édition */}
              {(isEditMode || !isUpdate) && (
                <>
                  <Button type="button" variant="outline" onClick={onPrevious} disabled={isFormDisabled}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Précédent
                  </Button>
                  <div className="flex gap-4">
                    {isEditMode && isUpdate && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          form.reset(initialData);
                          setIsEditMode(false);
                        }}
                      >
                        Annuler
                      </Button>
                    )}
                    <Button type="submit" disabled={isSubmitDisabled}>
                      {isMutationPending ? "Enregistrement..." : isUpdate ? "Mettre à jour" : "Suivant"}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
