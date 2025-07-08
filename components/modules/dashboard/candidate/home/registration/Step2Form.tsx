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
import { Plus, Trash2 } from "lucide-react"
import type { Step2Data, StepStatus } from "@/types/registration"
import { useSaveStep2, useUpdateStep2 } from "@/hooks/useRegistration"

const step2Schema = z.object({
  educationLevel: z.string().min(1, "Niveau d'éducation requis"),
  institution: z.string().min(2, "Institution requise"),
  graduationYear: z
    .number()
    .min(1950)
    .max(new Date().getFullYear() + 10),
  fieldOfStudy: z.string().min(2, "Domaine d'étude requis"),
  gpa: z.number().min(0).max(20).optional(),
  hasWorkExperience: z.boolean(),
  workExperience: z
    .array(
      z.object({
        company: z.string().min(2, "Nom de l'entreprise requis"),
        position: z.string().min(2, "Poste requis"),
        startDate: z.string().min(1, "Date de début requise"),
        endDate: z.string().optional(),
        description: z.string().min(10, "Description requise (min 10 caractères)"),
      }),
    )
    .optional(),
  languages: z
    .array(
      z.object({
        language: z.string().min(2, "Langue requise"),
        level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "NATIVE"]),
      }),
    )
    .min(1, "Au moins une langue requise"),
})

export interface Step2FormProps {
  initialData?: Step2Data
  onNext: () => void
  onPrevious: () => void
  isUpdate?: boolean
  canModify: boolean
  status: StepStatus | null
}

export function Step2Form({ initialData, onNext, onPrevious, isUpdate = false}: Readonly<Step2FormProps>) {
  const saveStep2 = useSaveStep2()
  const updateStep2 = useUpdateStep2()

  const form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: initialData || {
      educationLevel: "",
      institution: "",
      graduationYear: new Date().getFullYear(),
      fieldOfStudy: "",
      gpa: undefined,
      hasWorkExperience: false,
      workExperience: [],
      languages: [{ language: "", level: "INTERMEDIATE" }],
    },
  })

  const {
    fields: workFields,
    append: appendWork,
    remove: removeWork,
  } = useFieldArray({
    control: form.control,
    name: "workExperience",
  })

  const {
    fields: langFields,
    append: appendLang,
    remove: removeLang,
  } = useFieldArray({
    control: form.control,
    name: "languages",
  })

  const hasWorkExperience = form.watch("hasWorkExperience")

  const onSubmit = async (data: Step2Data) => {
    try {
      if (isUpdate) {
        await updateStep2.mutateAsync(data)
      } else {
        await saveStep2.mutateAsync(data)
      }
      onNext()
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)
    }
  }

  const isLoading = saveStep2.isPending || updateStep2.isPending

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Étape 2: Formation et expérience</CardTitle>
        <CardDescription>Partagez votre parcours académique et professionnel</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Formation */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Formation académique</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="educationLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Niveau d&apos;éducation *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BAC">Baccalauréat</SelectItem>
                          <SelectItem value="BAC+2">Bac+2 (BTS/DUT)</SelectItem>
                          <SelectItem value="BAC+3">Bac+3 (Licence)</SelectItem>
                          <SelectItem value="BAC+5">Bac+5 (Master)</SelectItem>
                          <SelectItem value="DOCTORAT">Doctorat</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="institution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution *</FormLabel>
                      <FormControl>
                        <Input placeholder="Université de Paris" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="fieldOfStudy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Domaine d&apos;étude *</FormLabel>
                      <FormControl>
                        <Input placeholder="Informatique" {...field} />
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
                      <FormLabel>Année de diplôme *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1950"
                          max={new Date().getFullYear() + 10}
                          {...field}
                          onChange={(e) => field.onChange(Number.parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gpa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Moyenne générale (optionnel)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.1"
                          min="0"
                          max="20"
                          placeholder="15.5"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.value ? Number.parseFloat(e.target.value) : undefined)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Expérience professionnelle */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <FormField
                  control={form.control}
                  name="hasWorkExperience"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>J&apos;ai une expérience professionnelle</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              {hasWorkExperience && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Expériences professionnelles</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        appendWork({
                          company: "",
                          position: "",
                          startDate: "",
                          endDate: "",
                          description: "",
                        })
                      }
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Ajouter
                    </Button>
                  </div>

                  {workFields.map((field, index) => (
                    <Card key={field.id} className="p-4">
                      <div className="flex justify-between items-start mb-4">
                        <h5 className="font-medium">Expérience {index + 1}</h5>
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeWork(index)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`workExperience.${index}.company`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Entreprise *</FormLabel>
                              <FormControl>
                                <Input placeholder="Google" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`workExperience.${index}.position`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Poste *</FormLabel>
                              <FormControl>
                                <Input placeholder="Développeur Frontend" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`workExperience.${index}.startDate`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date de début *</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`workExperience.${index}.endDate`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date de fin (optionnel)</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name={`workExperience.${index}.description`}
                        render={({ field }) => (
                          <FormItem className="mt-4">
                            <FormLabel>Description *</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Décrivez vos responsabilités et réalisations..."
                                className="min-h-[100px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Langues */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Langues</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendLang({ language: "", level: "INTERMEDIATE" })}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter
                </Button>
              </div>

              {langFields.map((field, index) => (
                <div key={field.id} className="flex gap-4 items-end">
                  <FormField
                    control={form.control}
                    name={`languages.${index}.language`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Langue *</FormLabel>
                        <FormControl>
                          <Input placeholder="Français" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`languages.${index}.level`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Niveau *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="BEGINNER">Débutant</SelectItem>
                            <SelectItem value="INTERMEDIATE">Intermédiaire</SelectItem>
                            <SelectItem value="ADVANCED">Avancé</SelectItem>
                            <SelectItem value="NATIVE">Natif</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {langFields.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeLang(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between">
              <Button type="button" variant="outline" onClick={onPrevious}>
                Précédent
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Sauvegarde..." : "Suivant"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
