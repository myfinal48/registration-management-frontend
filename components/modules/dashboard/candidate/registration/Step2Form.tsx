"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { StepStatus } from "@/types/registration"
import { useSaveStep2, useUpdateStep2 } from "@/hooks/useRegistration";
import { useState } from "react";

const step2Schema = z.object({
  phone: z.string().min(1, "Téléphone requis"),
  email: z.string().email("Email invalide"),
  address: z.string().min(1, "Adresse requise"),
  country: z.string().min(1, "Pays requis"),
  city: z.string().min(1, "Ville requise"),
  district: z.string().min(1, "Quartier requis"),
})

type Step2FormValues = z.infer<typeof step2Schema>

export interface Step2FormProps {
  initialData?: Step2FormValues
  onNext: () => void
  onPrevious: () => void
  isUpdate?: boolean
  canModify?: boolean
  status: StepStatus | null
}

export function Step2Form({ initialData, onNext, onPrevious, status }: Readonly<Step2FormProps>) {
  const form = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: initialData || {
      phone: "",
      email: "",
      address: "",
      country: "",
      city: "",
      district: "",
    },
    mode: "onTouched"
  })

  const saveStep2 = useSaveStep2();
  const updateStep2 = useUpdateStep2();

  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

  const [updateLoading, setUpdateLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(!isUpdate);

  const onSubmit = async (data: Step2FormValues) => {
    if (isUpdate) {
      updateStep2.mutate(data, {
        onSuccess: () => onNext(),
      });
    } else {
      saveStep2.mutate(data, {
        onSuccess: () => onNext(),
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
                  await updateStep2.mutateAsync(form.getValues());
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
        <CardTitle>Étape 2: Formation et expérience</CardTitle>
        <CardDescription>Partagez votre parcours académique et professionnel</CardDescription>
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
                      <Input placeholder="Numéro de téléphone" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input type="email" placeholder="votre@email.com" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="Adresse complète" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                    <FormControl>
                      <Input placeholder="Pays" {...field} value={field.value ?? ""} disabled={!isEditing} />
                    </FormControl>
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
                      <Input placeholder="Ville" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
                      <Input placeholder="Quartier" {...field} value={field.value ?? ""} disabled={!isEditing} />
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
