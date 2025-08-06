"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Major, MajorDTO } from "@/types";

const majorFormSchema = z.object({
  name: z.string().min(2, {
    message: "Le nom doit contenir au moins 2 caractères.",
  }).max(100, {
    message: "Le nom ne peut pas dépasser 100 caractères.",
  }),
  code: z.string().min(2, {
    message: "Le code doit contenir au moins 2 caractères.",
  }).max(20, {
    message: "Le code ne peut pas dépasser 20 caractères.",
  }),
  description: z.string().max(500, {
    message: "La description ne peut pas dépasser 500 caractères.",
  }).optional(),
  active: z.boolean(),
});

type MajorFormValues = z.infer<typeof majorFormSchema>;

interface MajorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MajorDTO) => void;
  major?: Major | null;
}

export function MajorDialog({ open, onOpenChange, onSubmit, major }: MajorDialogProps) {
  const form = useForm<MajorFormValues>({
    resolver: zodResolver(majorFormSchema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
      active: true,
    },
  });

  useEffect(() => {
    if (major) {
      form.reset({
        name: major.name,
        code: major.code,
        description: major.description,
        active: major.active,
      });
    } else {
      form.reset({
        name: "",
        code: "",
        description: "",
        active: true,
      });
    }
  }, [major, open, form]);

  const handleFormSubmit = (values: MajorFormValues) => {
    const submitData: Partial<MajorDTO> = {
      name: values.name,
      code: values.code,
      description: values.description || "",
      active: values.active,
    };

    if (major?.id) {
      submitData.id = major.id;
    }

    onSubmit(submitData as MajorDTO);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{major ? "Modifier une Filière" : "Ajouter une Filière"}</DialogTitle>
          <DialogDescription>
            {major 
              ? "Modifiez les informations de la filière ci-dessous." 
              : "Ajoutez une nouvelle filière en remplissant les informations ci-dessous."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom de la filière</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Informatique" {...field} />
                  </FormControl>
                  <FormDescription>
                    {"Le nom complet de la filière d'études."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code de la filière</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: INFO" {...field} />
                  </FormControl>
                  <FormDescription>
                    {"Code unique d'identification de la filière."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Description détaillée de la filière..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Description optionnelle de la filière.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Statut actif</FormLabel>
                    <FormDescription>
                      Détermine si la filière est disponible pour les inscriptions.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit">{major ? "Modifier" : "Ajouter"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
