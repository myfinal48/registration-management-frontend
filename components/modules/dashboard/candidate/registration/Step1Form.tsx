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
import { useSaveStep1, useUpdateStep1 } from "@/hooks/useRegistration";
import { useState } from "react";

const step1Schema = z.object({
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement"),
  firstNames: z.array(
    z.object({
      value: z.string().min(2, "Le prénom doit contenir au moins 2 caractères").regex(/^[A-Za-zÀ-ÿ\s-]+$/, "Lettres uniquement")
    })
  ).min(1, "Au moins un prénom est requis"),
  gender: z.enum(["M", "F", "Non-binary"], { required_error: "Genre requis" }),
  birthDate: z.string().refine(
    (val) => {
      if (!val) return false;
      const date = new Date(val);
      const now = new Date();
      const age = now.getFullYear() - date.getFullYear();
      return age > 16 || (age === 16 && now >= new Date(date.setFullYear(date.getFullYear() + 16)));
    },
    { message: "Vous devez avoir au moins 16 ans" }
  ),
  nationality: z.string().min(2, "Nationalité requise"),
  idType: z.enum(["CNI", "PASSPORT", "ACTE_NAISSANCE"], { required_error: "Type de pièce requis" }),
})

type Step1FormValues = {
  lastName: string;
  firstNames: { value: string }[];
  gender: "M" | "F" | "Non-binary";
  birthDate: string;
  nationality: string;
  idType: "CNI" | "PASSPORT" | "ACTE_NAISSANCE";
};

export function Step1Form({ initialData, onNext, status }: {
  initialData?: Partial<Step1FormValues>,
  onNext: () => void,
  status?: string | null
}) {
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

  const { fields, append, remove } = useFieldArray<Step1FormValues>({
    control: form.control,
    name: "firstNames",
  })

  const saveStep1 = useSaveStep1();
  const updateStep1 = useUpdateStep1();

  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

  const [updateLoading, setUpdateLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const onSubmit = async (data: Step1FormValues) => {
    const payload = {
      lastName: data.lastName,
      firstNames: data.firstNames.map(f => f.value),
      gender: data.gender,
      birthDate: data.birthDate,
      nationality: data.nationality,
      idType: form.getValues("idType"),
    };
    if (isUpdate) {
      updateStep1.mutate(payload, {
        onSuccess: () => onNext(),
      });
    } else {
    saveStep1.mutate(payload, {
      onSuccess: () => onNext(),
    });
    }
  };

  return (
    <Card className="w-full max-w-6xl mx-auto relative">
      {/* Boutons en haut à droite */}
      {isUpdate && (
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          {!isEditing ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              Mettre à jour
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  setUpdateLoading(true);
                  const payload = {
                    lastName: form.getValues("lastName"),
                    firstNames: form.getValues("firstNames").map(f => f.value),
                    gender: form.getValues("gender"),
                    birthDate: form.getValues("birthDate"),
                    nationality: form.getValues("nationality"),
                    idType: form.getValues("idType"),
                  };
                  await updateStep1.mutateAsync(payload);
                  setUpdateLoading(false);
                  setIsEditing(false);
                }}
                disabled={updateLoading}
              >
                {updateLoading ? (<span className="animate-spin mr-2 h-4 w-4 inline-block border-b-2 border-gray-900 rounded-full" />) : null}
                {updateLoading ? "Enregistrement..." : "Enregistrer"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(false)}
                disabled={updateLoading}
              >
                Annuler
              </Button>
            </>
          )}
        </div>
      )}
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
                      {fields.length > 1 && isEditing && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(idx)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              ))}
              {isEditing && (
                <Button type="button" variant="outline" size="sm" onClick={() => append({ value: "" })}> <Plus className="h-4 w-4 mr-2" /> Ajouter un prénom </Button>
              )}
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
                        <SelectItem value="ACTE_NAISSANCE">Acte de naissance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full">
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.formState.isValid}>
                Suivant
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
