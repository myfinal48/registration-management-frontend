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
import { useSaveStep2, useUpdateStep, useRegistrationStep } from "@/hooks/useRegistration";
import { useMyApplicationBySession } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { HttpStatus, isHttpError } from "@/lib/http-status";
import type { Step2Data } from "@/types/registration";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Edit, ChevronRight, ChevronLeft } from "lucide-react";

const step2Countries = [
  "Cameroun", "Tchad", "Centre-Afrique", "Guinée", "Gabon", "RDC",
  "Libéria", "Sao-tomé", "Nigéria", "Gunée-Equatoriale", "Congo", "Comore",
  "Maroc", "Algérie", "Tunisie", "Sénégal", "Côte d'Ivoire", "Autre"
] as const;

const step2Schema = z.object({
  phone: z.string()
    .min(1, "Téléphone requis")
    .regex(/^[+]?[0-9\s\-\(\)]{8,15}$/, "Format de téléphone invalide"),
  email: z.string().email("Email invalide"),
  address: z.string().min(1, "Adresse requise").max(200, "Adresse trop longue"),
  country: z.enum(step2Countries),
  city: z.string().min(1, "Ville requise").max(100, "Nom de ville trop long"),
  district: z.string().min(1, "Quartier requis").max(100, "Nom de quartier trop long"),
})

type Step2FormValues = Step2Data;

export interface Step2FormProps {
  onNext: () => void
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

export function Step2Form({ onNext, onPrevious }: Readonly<Step2FormProps>) {
  const { data: stepData, isLoading } = useRegistrationStep(2);
  const isStepRejected = stepData?.status === 'REJECTED';

  // Forcer le mode édition si l'étape est refusée, sinon commencer en mode non-édition
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (isStepRejected) {
      setIsEditMode(true);
    }
  }, [isStepRejected]);

  const initialData: Partial<Step2FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        const data = stepData.dataObject as Step2Data;
        return {
          ...data,
          country: (step2Countries as readonly string[]).includes(data.country)
            ? (data.country as Step2FormValues["country"])
            : "Autre",
        };
      } catch (error) {
        console.error('Erreur lors de la transformation des données initiales:', error as Error);
        toast.error('Erreur lors du chargement des données sauvegardées');
      }
    }
    return undefined;
  }, [stepData]);
  const form = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      phone: "",
      email: "",
      address: "",
      country: "Cameroun",
      city: "",
      district: "",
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

  const saveStep2 = useSaveStep2();
  const updateStep = useUpdateStep(2);

  const isUpdate = Boolean(stepData && stepData.dataObject);
  

  const { getActiveSessions } = useSessions();
  const activeSession = getActiveSessions?.data?.[0];
  const { data: applicationData } = useMyApplicationBySession(activeSession?.id);
  const canModifySteps = !applicationData || 
                        applicationData.applicationStatus === 'IN_PROGRESS' || 
                        applicationData.applicationStatus === 'REJECTED' ||
                        isStepRejected;
  
  const { isSubmitting, isDirty } = form.formState;
  const isMutationPending = saveStep2.isPending || updateStep.isPending;

  const isFormDisabled = isSubmitting || isMutationPending || !canModifySteps || (!isEditMode && isUpdate);
  const isSubmitDisabled = isFormDisabled || (isUpdate && !isDirty);

  const onSubmit = async (data: Step2FormValues) => {
    const payload: Step2Data = { ...data };
    const mutation = isUpdate ? updateStep : saveStep2;
    
    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(isUpdate ? "Coordonnées mises à jour avec succès !" : "Coordonnées enregistrées !");
        onNext();
      },
      onError: (error: unknown) => handleStepError(error, isUpdate, payload)
    });
  };

  const handleStepError = (error: unknown, wasUpdate: boolean, payload: Step2Data) => {
    if (wasUpdate) {
      handleUpdateError(error, payload);
    } else {
      handleCreateError(error, payload);
    }
  };

  const handleUpdateError = (error: unknown, payload: Step2Data) => {
    saveStep2.mutate(payload, {
      onSuccess: () => {
        toast.success("Coordonnées enregistrées !");
        onNext();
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

  const handleCreateError = (error: unknown, payload: Step2Data) => {
    if (isHttpError(error, HttpStatus.CONFLICT)) {
      retryWithUpdate(payload);
    } else {
      const errorMessage = extractErrorMessage(error);
      toast.error(errorMessage);
    }
  };

  const retryWithUpdate = (payload: Step2Data) => {
    updateStep.mutate(payload, {
      onSuccess: () => {
        toast.success("Coordonnées mises à jour avec succès !");
        onNext();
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
        <CardTitle>Étape 2: Coordonnées</CardTitle>
        <CardDescription>
          Vos informations de contact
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
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Téléphone *</FormLabel>
                    <FormControl>
                      <Input placeholder="+33 1 23 45 67 89" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="votre@email.com" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adresse *</FormLabel>
                    <FormControl>
                      <Input placeholder="Adresse complète" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col gap-6 min-w-[250px] flex-1">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pays *</FormLabel>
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
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ville *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ville" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quartier *</FormLabel>
                    <FormControl>
                      <Input placeholder="Quartier" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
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
                    <Button type="button" onClick={onNext}>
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
