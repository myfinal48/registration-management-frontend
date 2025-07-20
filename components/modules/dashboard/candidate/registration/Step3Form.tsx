"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import type { StepStatus } from "@/types/registration"
import { useSaveStep3, useUpdateStep3 } from "@/hooks/useRegistration";
import { useState } from "react";

const step3Schema = z.object({
  previousSchool: z.string().min(1, "École précédente requise"),
  educationLevel: z.string().min(1, "Niveau d'éducation requis"),
  graduationYear: z.string().min(1, "Année d'obtention requise"),
  honors: z.string().min(1, "Mention requise"),
  diplomaCountry: z.string().min(1, "Pays du diplôme requis"),
})

type Step3FormValues = z.infer<typeof step3Schema>

export interface Step3FormProps {
  initialData?: Step3FormValues
  onComplete: () => void
  onPrevious: () => void
  isUpdate?: boolean
  canModify?: boolean
  status: StepStatus | null
}

export function Step3Form({ initialData, onComplete, onPrevious, status }: Readonly<Step3FormProps>) {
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

  const saveStep3 = useSaveStep3();
  const updateStep3 = useUpdateStep3();

  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

  const [updateLoading, setUpdateLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(!isUpdate);

  const onSubmit = async (data: Step3FormValues) => {
    if (isUpdate) {
      updateStep3.mutate(data, {
        onSuccess: () => onComplete(),
      });
    } else {
      saveStep3.mutate(data, {
        onSuccess: () => onComplete(),
      });
    }
  }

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
                  await updateStep3.mutateAsync(form.getValues());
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
                      <Input placeholder="Nom de l'école précédente" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="Licence, Master, etc." {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="2023" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="Très bien, Bien, etc." {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="Pays du diplôme" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
              <Button type="submit">
                Suivant
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
