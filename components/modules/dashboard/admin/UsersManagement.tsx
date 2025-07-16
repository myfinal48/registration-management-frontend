"use client"

import { useUsers, useUser } from "@/hooks/useUsers"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserDataTable } from "./UserDataTable"
import { Separator } from "@/components/ui/separator"
import { LoaderCircle, Plus, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { UserRoles, User, RegisterRequest } from "@/types"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { toast } from "sonner"
import { SubmitButton } from "@/components/global"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

const userSchema = z.object({
  username: z.string().min(2, "Nom d'utilisateur requis"),
  email: z.string().email("Email valide requis"),
  firstName: z.string().min(1, "Prénom requis"),
  lastName: z.string().min(1, "Nom requis"),
  role: z.nativeEnum(UserRoles),
  password: z.string().min(6, "Mot de passe requis").optional(), // only for create
  confirmPassword: z.string().optional(),
}).refine((data) => {
  // Si password est défini, confirmPassword doit être égal à password
  if (data.password) {
    return data.password === data.confirmPassword;
  }
  return true;
}, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

type UserFormType = z.infer<typeof userSchema>

export function UsersManagement() {
  const { getUsers } = useUsers()
  const [open, setOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const { createUser, updateUser, deleteUser } = useUser({})
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Formulaire pour create/edit
  const userSchema = z.object({
    username: z.string().min(2, "Nom d'utilisateur requis"),
    email: z.string().email("Email valide requis"),
    firstName: z.string().min(1, "Prénom requis"),
    lastName: z.string().min(1, "Nom requis"),
    role: z.nativeEnum(UserRoles),
    password: z.string().min(6, "Mot de passe requis").optional(), // only for create
  });

  type UserFormType = z.infer<typeof userSchema>;

  const form = useForm<UserFormType>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      email: "",
      firstName: "",
      lastName: "",
      role: UserRoles.CANDIDATE,
      password: "",
      confirmPassword: "",
    },
  });

  // Ouvre le modal de création
  const handleOpenCreate = () => {
    setEditMode(false);
    setSelectedUser(null);
    form.reset({ username: "", email: "", firstName: "", lastName: "", role: UserRoles.CANDIDATE, password: "", confirmPassword: "" });
    setOpen(true);
  };

  // Ouvre le modal d'édition
  const handleOpenEdit = (user: User) => {
    setEditMode(true);
    setSelectedUser(user);
    form.reset({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      password: "",
      confirmPassword: "",
    });
    setOpen(true);
  };

  // Soumission du formulaire
  const onSubmit = async (values: UserFormType) => {
    console.log("onSubmit called", { values, editMode, selectedUser });
    try {
      if (editMode && selectedUser) {
        // Edition
        const { password, confirmPassword, ...updateData } = values; // confirmPassword n'est jamais envoyé
        console.log("Calling updateUser.mutateAsync", { id: selectedUser.id, updateData });
        await updateUser.mutateAsync({ id: selectedUser.id, data: updateData });
        toast.success("Utilisateur modifié !");
      } else {
        // Création
        if (!values.password) {
          toast.error("Le mot de passe est requis pour la création");
          return;
        }
        const { confirmPassword, ...createData } = values;
        console.log("Calling createUser.mutateAsync", { data: createData });
        await createUser.mutateAsync({ data: createData as RegisterRequest });
        toast.success("Utilisateur créé !");
      }
      setOpen(false);
    } catch (error) {
      // Error handling is already in the hooks, but can add more specific logic here if needed
      console.error("Form submission error:", error);
    }
  };

  // Suppression
  const handleDelete = async () => {
    if (deleteId) {
      await deleteUser.mutateAsync(deleteId).then(() => {
        toast.success("Utilisateur supprimé !")
      }).finally(() => {
        setDeleteId(null)
      })
    }
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Gestion des utilisateurs</CardTitle>
          <Button size="sm" variant="default" className="gap-2 cursor-pointer" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" /> Nouvel utilisateur
          </Button>
        </div>
      </CardHeader>
      <Separator />
      <CardContent>
        {getUsers.isLoading ? (
          <div className="flex justify-center items-center py-10">
            <LoaderCircle className="animate-spin h-6 w-6 text-muted-foreground" />
          </div>
        ) : (
          <UserDataTable
            data={getUsers.data || []}
            onEdit={handleOpenEdit}
            onDelete={user => setDeleteId(user.id)}
          />
        )}
      </CardContent>

      {/* Modal création/édition */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editMode ? "Modifier l'utilisateur" : "Créer un utilisateur"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom d'utilisateur</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={form.formState.isSubmitting} />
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
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} disabled={form.formState.isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={form.formState.isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={form.formState.isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rôle</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={form.formState.isSubmitting}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un rôle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(UserRoles).map((role) => (
                          <SelectItem key={role} value={role}>{role}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!editMode && (
                <>
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mot de passe</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              {...field}
                              disabled={form.formState.isSubmitting}
                            />
                            <button
                              type="button"
                              tabIndex={-1}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                              onClick={() => setShowPassword((v) => !v)}
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Champ de confirmation du mot de passe, affiché seulement si un mot de passe est saisi */}
                  {form.watch("password") && (
                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirmer le mot de passe</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                type={showConfirmPassword ? "text" : "password"}
                                {...field}
                                disabled={form.formState.isSubmitting}
                              />
                              <button
                                type="button"
                                tabIndex={-1}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                                onClick={() => setShowConfirmPassword((v) => !v)}
                              >
                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </>
              )}
              <DialogFooter>
                <SubmitButton type="submit" loading={form.formState.isSubmitting}>
                  {editMode ? "Enregistrer" : "Créer"}
                </SubmitButton>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Annuler
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation suppression */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer l'utilisateur ?</DialogTitle>
          </DialogHeader>
          <div>Cette action est irréversible. Voulez-vous vraiment supprimer cet utilisateur ?</div>
          <DialogFooter>
            <SubmitButton variant="destructive" onClick={handleDelete} loading={deleteUser.status === 'pending'} disabled={deleteUser.status === 'pending'}>
              Supprimer
            </SubmitButton>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Annuler
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
} 