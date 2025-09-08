"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Plus, Trash2, Edit, ChevronRight } from "lucide-react"
import { useSaveStep1, useUpdateStep, useRegistrationStep } from "@/hooks/useRegistration";
import { useMyApplicationBySession } from "@/hooks/useApplication";
import { useSessions } from "@/hooks/useSessions";
import { HttpStatus, isHttpError } from "@/lib/http-status";
import type { Step1Data } from "@/types/registration";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

// Liste des nationalités autorisées alignée sur Step1Data (types/registration.ts)
const step1Nationalities = [
  "Cameroun", "Tchad", "Centre-Afrique", "Guinée", "Gabon", "RDC",
  "Libéria", "Sao-tomé", "Nigéria", "Gunée-Equatoriale", "Congo", "Maroc",
  "Algérie", "Tunisie", "Sénégal", "Côte d'Ivoire", "Comore", "Autre"
] as const;

const step1Schema = z.object({
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement"),
  firstNames: z.array(
    z.object({
      value: z.string().min(2, "Le prénom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement")
    })
  ).min(1, "Au moins un prénom est requis"),
  gender: z.enum(["M", "F", "Non-binary"]),
  birthDate: z.string()
    .min(1, "Date de naissance requise")
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const minAge = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());
      const maxAge = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
      return birthDate >= minAge && birthDate <= maxAge;
    }, "Vous devez avoir entre 16 et 100 ans"),
  nationality: z.enum(step1Nationalities),
  idType: z.enum(["CNI", "PASSPORT", "BIRTH_CERTIFICATE"]),
})

type Step1FormValues = Omit<Step1Data, "firstNames"> & { firstNames: { value: string }[] };

interface Step1FormProps {
  onNext: () => void,
  status?: string | null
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

export function Step1Form({ onNext }: Readonly<Step1FormProps>) {
  const { data: stepData, isLoading } = useRegistrationStep(1);
  const isStepRejected = stepData?.status === 'REJECTED';

  // Forcer le mode édition si l'étape est refusée, sinon commencer en mode non-édition
  const [isEditMode, setIsEditMode] = useState(false); // Initialiser à false pour éviter un rendu incohérent

  useEffect(() => {
    if (isStepRejected) {
      setIsEditMode(true);
    }
  }, [isStepRejected]);

  const initialData: Partial<Step1FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        const data = stepData.dataObject as Step1Data;
        return {
          lastName: data.lastName,
          firstNames: data.firstNames.map(name => ({ value: name })),
          gender: data.gender,
          birthDate: data.birthDate,
          nationality: (step1Nationalities as readonly string[]).includes(data.nationality)
            ? (data.nationality as Step1FormValues["nationality"])
            : "Autre",
          idType: data.idType
        };
      } catch (error) {
        console.error('Erreur lors de la transformation des données initiales:', error as Error);
        toast.error('Erreur lors du chargement des données sauvegardées');
      }
    }
    return undefined;
  }, [stepData]);

  const form = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      lastName: "",
      firstNames: [{ value: "" }],
      gender: "M",
      birthDate: "",
      nationality: "Cameroun",
      idType: "CNI"
    },
  })

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
      // Si on a des données existantes, on commence en mode lecture
      setIsEditMode(false);
    } else {
      // Si pas de données, on commence en mode édition
      setIsEditMode(true);
    }
  }, [initialData, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "firstNames",
  })

  const saveStep1 = useSaveStep1();
  const updateStep = useUpdateStep(1);

  const isUpdate = Boolean(stepData && stepData.dataObject);

  const { getActiveSessions } = useSessions();
  const activeSession = getActiveSessions?.data?.[0];
  const { data: applicationData } = useMyApplicationBySession(activeSession?.id);
  const canModifySteps = !applicationData || 
                        applicationData.applicationStatus === 'IN_PROGRESS' || 
                        applicationData.applicationStatus === 'REJECTED' ||
                        isStepRejected;
  
  const { isSubmitting, isDirty } = form.formState;
  const isMutationPending = saveStep1.isPending || updateStep.isPending;

  const isFormDisabled = isSubmitting || isMutationPending || !canModifySteps || (!isEditMode && isUpdate);
  const isSubmitDisabled = isFormDisabled || (isUpdate && !isDirty);

  if (isLoading) {
    return <LoadingContent />;
  }

  const onSubmit = async (data: Step1FormValues) => {
    const payload: Step1Data = {
      lastName: data.lastName,
      firstNames: data.firstNames.map(f => f.value),
      gender: data.gender,
      birthDate: data.birthDate,
      nationality: data.nationality,
      idType: data.idType,
    };
    
    const mutation = isUpdate ? updateStep : saveStep1;
    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(isUpdate ? "Informations mises à jour avec succès !" : "Informations enregistrées !");
        onNext();
      },
      onError: (error: unknown) => handleStepError(error, isUpdate, payload)
    });
  };

  const handleStepError = (error: unknown, wasUpdate: boolean, payload: Step1Data) => {
    if (wasUpdate) {
      handleUpdateError(error, payload);
    } else {
      handleCreateError(error, payload);
    }
  };

  const handleUpdateError = (error: unknown, payload: Step1Data) => {
    saveStep1.mutate(payload, {
      onSuccess: () => {
        toast.success("Informations enregistrées !");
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

  const handleCreateError = (error: unknown, payload: Step1Data) => {
    if (isHttpError(error, HttpStatus.CONFLICT)) {
      retryWithUpdate(payload);
    } else {
      const errorMessage = extractErrorMessage(error);
      toast.error(errorMessage);
    }
  };

  const retryWithUpdate = (payload: Step1Data) => {
    updateStep.mutate(payload, {
      onSuccess: () => {
        toast.success("Informations mises à jour avec succès !");
        onNext();
      },
      onError: (updateError: unknown) => {
        const errorMessage = extractErrorMessage(updateError);
        toast.error(errorMessage);
      }
    });
  };

  return (
    <Card className="w-full max-w-6xl mx-auto relative">
      <CardHeader>
        <CardTitle>Étape 1 : Informations personnelles</CardTitle>
        <CardDescription>
          Remplissez vos informations de base pour l&apos;inscription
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
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom *</FormLabel>
                    <FormControl>
                      <Input placeholder="Votre nom" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Prénoms dynamiques */}
              <FormLabel>Prénom(s) *</FormLabel>
              {fields.map((f, idx) => (
                <FormField
                  key={f.id}
                  control={form.control}
                  name={`firstNames.${idx}.value`}
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Input placeholder={`Prénom ${idx + 1}`} {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                      </FormControl>
                      {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(idx)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ value: "" })}> <Plus className="h-4 w-4 mr-2" /> Ajouter un prénom </Button>
            </div>
            <div className="flex flex-col gap-6 min-w-[250px] flex-1">
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sexe *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="M">Homme</SelectItem>
                        <SelectItem value="F">Femme</SelectItem>
                        <SelectItem value="Non-binary">Non-binaire</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de naissance *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} value={field.value ?? ""} disabled={isFormDisabled} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nationality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nationalité *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner votre nationalité" />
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
                        <SelectItem value="Sao tomé">Sao tomé</SelectItem>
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
                name="idType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type de pièce d&apos;identité *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isFormDisabled}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="CNI">Carte Nationale d&apos;Identité</SelectItem>
                        <SelectItem value="PASSPORT">Passeport</SelectItem>
                        <SelectItem value="BIRTH_CERTIFICATE">Acte de naissance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full flex justify-between mt-8 gap-4">
              {/* Boutons de navigation par défaut */}
              {!isEditMode && isUpdate && (
                <>
                  <div></div> {/* Spacer pour aligner le bouton suivant à droite */}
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
              
              {/* Boutons d'édition */}
              {(isEditMode || !isUpdate) && (
                <>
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
                </>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
