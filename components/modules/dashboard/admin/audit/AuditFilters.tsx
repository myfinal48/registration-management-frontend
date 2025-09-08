"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { X, Search, Filter, Calendar } from "lucide-react"
import { UserCombobox } from "./UserCombobox"
import type { AuditLogFilters } from "@/types/audit"
import { ActionType } from "@/types/audit"
import { UserRoles } from "@/types"

const auditFiltersSchema = z
  .object({
    userId: z.string().optional(),
    userRole: z.string().optional(),
    actionType: z.nativeEnum(ActionType).optional(),
    success: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.from && data.to) {
        return new Date(data.from) <= new Date(data.to)
      }
      return true
    },
    {
      message: "La date de début doit être antérieure à la date de fin",
      path: ["to"],
    },
  )

type AuditFiltersFormData = z.infer<typeof auditFiltersSchema>

interface AuditFiltersProps {
  filters: AuditLogFilters
  onFiltersChange: (filters: AuditLogFilters) => void
  onSearch: () => void
  isLoading?: boolean
}

const USER_ROLES = Object.values(UserRoles)

export function AuditFilters({ filters, onFiltersChange, onSearch, isLoading }: AuditFiltersProps) {
  const form = useForm<AuditFiltersFormData>({
    resolver: zodResolver(auditFiltersSchema),
    defaultValues: {
      userId: filters.userId?.toString() || "",
      userRole: filters.userRole || "ALL",
      actionType: filters.actionType || undefined,
      success: filters.success?.toString() || "ALL",
      from: filters.from || "",
      to: filters.to || "",
    },
  })

  const onSubmit = (data: AuditFiltersFormData) => {
    const newFilters: AuditLogFilters = {
      userId: data.userId ? Number.parseInt(data.userId) : undefined,
      userRole: data.userRole === "ALL" ? undefined : data.userRole,
      actionType: data.actionType || undefined,
      success: data.success === "ALL" ? undefined : data.success === "true",
      from: data.from || undefined,
      to: data.to || undefined,
    }

    onFiltersChange(newFilters)
    onSearch()
  }

  const clearAllFilters = () => {
    const emptyFilters: AuditLogFilters = {}
    onFiltersChange(emptyFilters)
    form.reset({
      userId: "",
      userRole: "ALL",
      actionType: undefined,
      success: "ALL",
      from: "",
      to: "",
    })
    onSearch() // Ajouté pour recharger la liste après reset
  }

  const hasActiveFilters = Object.values(filters).some((value) => value !== undefined && value !== "")

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter((value) => value !== undefined && value !== "").length
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres d&apos;audit
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-2">
                  {getActiveFiltersCount()} actif{getActiveFiltersCount() > 1 ? "s" : ""}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Filtrez les logs d&apos;audit par utilisateur, action, statut et période</CardDescription>
          </div>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearAllFilters}>
              <X className="mr-2 h-4 w-4" />
              Effacer tout
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* User ID */}
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Utilisateur</FormLabel>
                    <FormControl>
                      <UserCombobox
                        value={field.value || ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* User Role */}
              <FormField
                control={form.control}
                name="userRole"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rôle utilisateur</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un rôle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ALL">Tous les rôles</SelectItem>
                        {USER_ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Action Type */}
              <FormField
                control={form.control}
                name="actionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type d&apos;action</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une action" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ALL">Toutes les actions</SelectItem>
                        {Object.values(ActionType).map((action) => (
                          <SelectItem key={action} value={action}>
                            {action.replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Success Status */}
              <FormField
                control={form.control}
                name="success"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un statut" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ALL">Tous les statuts</SelectItem>
                        <SelectItem value="true">Succès</SelectItem>
                        <SelectItem value="false">Échec</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date From */}
              <FormField
                control={form.control}
                name="from"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de début</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Calendar className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input type="date" className="pl-8" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="to"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de fin</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Calendar className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input type="date" className="pl-8" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={isLoading} className="flex-1">
                <Search className="mr-2 h-4 w-4" />
                {isLoading ? "Recherche..." : "Rechercher"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
