"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { StepStatus } from "@/types/registration"
import { useSaveStep2, useUpdateStep2, useRegistrationStep } from "@/hooks/useRegistration";
import type { Step2Data } from "@/types";
import { LoadingContent } from "@/components/global";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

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
  onNext: () => void
  onPrevious: () => void
  status: StepStatus | null
}

export function Step2Form({ onNext, onPrevious, status }: Readonly<Step2FormProps>) {
  const { data: stepData, isLoading } = useRegistrationStep(2);

  const initialData: Partial<Step2FormValues> | undefined = useMemo(() => {
    if (stepData && stepData.dataObject) {
      try {
        return stepData.dataObject as Step2Data;
      } catch {}
    }
    return undefined;
  }, [stepData]);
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

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  const saveStep2 = useSaveStep2();
  const updateStep2 = useUpdateStep2();
  const isUpdate = status === "IN_PROGRESS" || status === "REJECTED";

  const onSubmit = async (data: Step2FormValues) => {
    const payload: Step2Data = { ...data };
    const mutation = isUpdate ? updateStep2 : saveStep2;
    mutation.mutate(payload, {
      onSuccess: onNext,
    });
  }

  const handleUpdate = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      toast.error("Veuillez corriger les erreurs dans le formulaire.");
      return;
    }
    const data = form.getValues();
    const payload: Step2Data = { ...data };

    updateStep2.mutate(payload, {
      onSuccess: () => {
        toast.success("Coordonnées mises à jour avec succès !");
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
        <CardTitle>Étape 2: Coordonnées</CardTitle>
        <CardDescription>Vos informations de contact</CardDescription>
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
                      <Input placeholder="Numéro de téléphone" {...field} value={field.value ?? ""} />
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
                      <Input type="email" placeholder="votre@email.com" {...field} value={field.value ?? ""} />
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
                      <Input placeholder="Adresse complète" {...field} value={field.value ?? ""} />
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
                      <Input placeholder="Pays" {...field} value={field.value ?? ""} />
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
                      <Input placeholder="Ville" {...field} value={field.value ?? ""} />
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
                      <Input placeholder="Quartier" {...field} value={field.value ?? ""} />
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
                  <Button type="button" variant="secondary" onClick={handleUpdate} disabled={updateStep2.isPending}>
                    {updateStep2.isPending ? "Mise à jour..." : "Mettre à jour"}
                  </Button>
                )}
                <Button type="submit" disabled={saveStep2.isPending || updateStep2.isPending}>
                  {saveStep2.isPending || updateStep2.isPending ? "Enregistrement..." : "Suivant"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
