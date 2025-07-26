"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Plus, Trash2 } from "lucide-react"
import { useSaveStep1, useUpdateStep1, useRegistrationStep } from "@/hooks/useRegistration";
import type { Step1Data } from "@/types";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

const step1Schema = z.object({
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement"),
  firstNames: z.array(
    z.object({
      value: z.string().min(2, "Le prénom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement")
    })
  ).min(1, "Au moins un prénom est requis"),
  gender: z.enum(["M", "F", "Non-binary"], { required_error: "Genre requis" }),
  birthDate: z.string().min(1, "Date de naissance requise"),
  nationality: z.string().min(2, "Nationalité requise"),
  idType: z.enum(["CNI", "PASSPORT", "BIRTH_CERTIFICATE"], { required_error: "Type de pièce requis" }),
})

type Step1FormValues = z.infer<typeof step1Schema>;

interface Step1FormProps {
  initialData?: Partial<Step1FormValues>,
  onNext: () => void,
  status?: string | null,
  isLoading?: boolean
}

export function Step1Form({ onNext, status }: Readonly<Omit<Step1FormProps, 'initialData' | 'isLoading'>>) {
  const { data: stepData, isLoading } = useRegistrationStep(1);

  const initialData: Partial<Step1FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        const data = stepData.dataObject as Step1Data;
        return {
          lastName: data.lastName,
          firstNames: data.firstNames.map(name => ({ value: name })),
          gender: data.gender,
          birthDate: data.birthDate,
          nationality: data.nationality,
          idType: data.idType
        };
      } catch {}
    }
    return undefined;
  }, [stepData]);

  const form = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: initialData || {
      lastName: "",
      firstNames: [{ value: "" }],
      gender: "M",
      birthDate: "",
      nationality: "",
      idType: "CNI"
    },
  })

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const { fields, append, remove } = useFieldArray<Step1FormValues>({
    control: form.control,
    name: "firstNames",
  })

  const saveStep1 = useSaveStep1();
  const updateStep1 = useUpdateStep1();
  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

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
    const mutation = isUpdate ? updateStep1 : saveStep1;
    mutation.mutate(payload, {
      onSuccess: onNext,
    });
  };

  const handleUpdate = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      toast.error("Veuillez corriger les erreurs dans le formulaire.");
      return;
    }
    const data = form.getValues();
    const payload: Step1Data = {
      lastName: data.lastName,
      firstNames: data.firstNames.map(f => f.value),
      gender: data.gender,
      birthDate: data.birthDate,
      nationality: data.nationality,
      idType: data.idType,
    };

    updateStep1.mutate(payload, {
      onSuccess: () => {
        toast.success("Informations mises à jour avec succès !");
      },
      onError: () => {
        toast.error("Une erreur est survenue lors de la mise à jour.");
      }
    });
  };

  return (
    <Card className="w-full max-w-6xl mx-auto relative">
      <CardHeader>
        <CardTitle>Étape 1 : Informations personnelles</CardTitle>
        <CardDescription>Remplissez vos informations de base pour l&apos;inscription</CardDescription>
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
                      <Input placeholder="Votre nom" {...field} value={field.value ?? ""} disabled={form.formState.isSubmitting} />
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
                        <Input placeholder={`Prénom ${idx + 1}`} {...field} value={field.value ?? ""} disabled={form.formState.isSubmitting} />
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={form.formState.isSubmitting}>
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
                      <Input type="date" {...field} value={field.value ?? ""} disabled={form.formState.isSubmitting} />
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
                    <FormControl>
                      <Input placeholder="Nationalité" {...field} value={field.value ?? ""} disabled={form.formState.isSubmitting} />
                    </FormControl>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={form.formState.isSubmitting}>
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
            <div className="w-full flex justify-end mt-8 gap-4">
              {isUpdate && (
                <Button type="button" variant="secondary" onClick={handleUpdate} disabled={updateStep1.isPending}>
                  {updateStep1.isPending ? "Mise à jour..." : "Mettre à jour"}
                </Button>
              )}
              <Button type="submit" disabled={form.formState.isSubmitting || saveStep1.isPending || updateStep1.isPending}>
                {form.formState.isSubmitting || saveStep1.isPending || updateStep1.isPending ? "Enregistrement..." : "Suivant"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
