"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Trash2, Upload } from "lucide-react"
import type { Step3Data, StepStatus } from "@/types/registration"
import { useSaveStep3, useUpdateStep3 } from "@/hooks/useRegistration"

const step3Schema = z.object({
  motivation: z.string().min(50, "La motivation doit contenir au moins 50 caractères"),
  goals: z.string().min(30, "Les objectifs doivent contenir au moins 30 caractères"),
  availableStartDate: z.string().min(1, "Date de début requise"),
  preferredSchedule: z.enum(["FULL_TIME", "PART_TIME", "EVENING", "WEEKEND"]),
  hasSpecialNeeds: z.boolean(),
  specialNeeds: z.string().optional(),
  emergencyContact: z.object({
    name: z.string().min(2, "Nom du contact requis"),
    relationship: z.string().min(2, "Relation requise"),
    phone: z.string().min(10, "Téléphone requis"),
    email: z.string().email("Email invalide"),
  }),
  documents: z
    .array(
      z.object({
        type: z.string().min(1, "Type de document requis"),
        fileName: z.string().min(1, "Nom de fichier requis"),
        fileUrl: z.string().url("URL invalide"),
      }),
    )
    .min(1, "Au moins un document requis"),
})

export interface Step3FormProps {
  initialData?: Step3Data
  onComplete: () => void
  onPrevious: () => void
  isUpdate?: boolean
  canModify: boolean
  status: StepStatus | null
}

export function Step3Form({ initialData, onComplete, onPrevious, isUpdate = false }: Readonly<Step3FormProps>) {
  const saveStep3 = useSaveStep3()
  const updateStep3 = useUpdateStep3()

  const form = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: initialData || {
      motivation: "",
      goals: "",
      availableStartDate: "",
      preferredSchedule: "FULL_TIME",
      hasSpecialNeeds: false,
      specialNeeds: "",
      emergencyContact: {
        name: "",
        relationship: "",
        phone: "",
        email: "",
      },
      documents: [],
    },
  })

  const {
    fields: docFields,
    append: appendDoc,
    remove: removeDoc,
  } = useFieldArray({
    control: form.control,
    name: "documents",
  })

  const hasSpecialNeeds = form.watch("hasSpecialNeeds")

  const onSubmit = async (data: Step3Data) => {
    try {
      if (isUpdate) {
        await updateStep3.mutateAsync(data)
      } else {
        await saveStep3.mutateAsync(data)
      }
      onComplete()
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)
    }
  }

  const isLoading = saveStep3.isPending || updateStep3.isPending

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Étape 3: Finalisation</CardTitle>
        <CardDescription>Dernières informations et documents requis</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Motivation et objectifs */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Motivation et objectifs</h3>

              <FormField
                control={form.control}
                name="motivation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lettre de motivation *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Expliquez pourquoi vous souhaitez rejoindre notre programme..."
                        className="min-h-[150px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="goals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Objectifs professionnels *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Décrivez vos objectifs à court et long terme..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Disponibilités */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Disponibilités</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="availableStartDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date de début souhaitée *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredSchedule"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Horaires préférés *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="FULL_TIME">Temps plein</SelectItem>
                          <SelectItem value="PART_TIME">Temps partiel</SelectItem>
                          <SelectItem value="EVENING">Soirée</SelectItem>
                          <SelectItem value="WEEKEND">Week-end</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Besoins spéciaux */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="hasSpecialNeeds"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>J&apos;ai des besoins spéciaux ou des accommodements requis</FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {hasSpecialNeeds && (
                <FormField
                  control={form.control}
                  name="specialNeeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Détails des besoins spéciaux</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Décrivez vos besoins spéciaux ou accommodements requis..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Contact d'urgence */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact d&apos;urgence</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="emergencyContact.name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom complet *</FormLabel>
                      <FormControl>
                        <Input placeholder="Jean Dupont" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergencyContact.relationship"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relation *</FormLabel>
                      <FormControl>
                        <Input placeholder="Père, Mère, Conjoint..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergencyContact.phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Téléphone *</FormLabel>
                      <FormControl>
                        <Input placeholder="+33 1 23 45 67 89" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emergencyContact.email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="contact@email.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Documents requis</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendDoc({
                      type: "",
                      fileName: "",
                      fileUrl: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter
                </Button>
              </div>

              {docFields.map((field, index) => (
                <Card key={field.id} className="p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h5 className="font-medium">Document {index + 1}</h5>
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeDoc(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name={`documents.${index}.type`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type de document *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionner" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="CV">CV</SelectItem>
                              <SelectItem value="DIPLOME">Diplôme</SelectItem>
                              <SelectItem value="RELEVÉ_NOTES">Relevé de notes</SelectItem>
                              <SelectItem value="LETTRE_RECOMMANDATION">Lettre de recommandation</SelectItem>
                              <SelectItem value="PIECE_IDENTITE">Pièce d&apos;identité</SelectItem>
                              <SelectItem value="AUTRE">Autre</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`documents.${index}.fileName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom du fichier *</FormLabel>
                          <FormControl>
                            <Input placeholder="cv.pdf" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`documents.${index}.fileUrl`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL du fichier *</FormLabel>
                          <div className="flex gap-2">
                            <FormControl>
                              <Input placeholder="https://..." {...field} />
                            </FormControl>
                            <Button type="button" variant="outline" size="sm">
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              ))}

              {docFields.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun document ajouté</p>
                  <p className="text-sm">Cliquez sur Ajouter pour commencer</p>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={onPrevious}>
                Précédent
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Finalisation..." : "Terminer l'inscription"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
