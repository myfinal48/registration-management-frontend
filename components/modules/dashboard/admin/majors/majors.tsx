"use client";

import { useState } from "react";
import { DataTable } from "./data-table";
import { createColumns } from "./columns";
import {
  useMajors,
  useCreateMajor,
  useUpdateMajor,
  useDeleteMajor,
  useUpdateMajorStatus,
} from "@/hooks/useMajors";
import { Major, MajorDTO, MajorStatusUpdateDTO } from "@/types";
import { MajorDialog } from "./major-dialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function Majors() {
  const { data: majors = [], isLoading } = useMajors();

  const createMajorMutation = useCreateMajor();
  const updateMajorMutation = useUpdateMajor();
  const deleteMajorMutation = useDeleteMajor();
  const updateStatusMutation = useUpdateMajorStatus();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMajor, setSelectedMajor] = useState<Major | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [majorToDelete, setMajorToDelete] = useState<Major | null>(null);

  const handleFormSubmit = (data: MajorDTO) => {
    if (selectedMajor) {
      updateMajorMutation.mutate({ id: selectedMajor.id, data });
    } else {
      createMajorMutation.mutate(data);
    }
    setIsDialogOpen(false);
    setSelectedMajor(null);
  };

  const handleCreate = () => {
    setSelectedMajor(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (major: Major) => {
    setSelectedMajor(major);
    setIsDialogOpen(true);
  };

  const handleDelete = (major: Major) => {
    setMajorToDelete(major);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (majorToDelete) {
      deleteMajorMutation.mutate(majorToDelete.id);
      setIsDeleteDialogOpen(false);
      setMajorToDelete(null);
    }
  };

  const handleToggleStatus = (major: Major) => {
    const statusData: MajorStatusUpdateDTO = { isActive: !major.active };
    updateStatusMutation.mutate({ id: major.id, data: statusData });
  };

  return (
    <div className="w-full lg:max-w-6xl mx-auto">
      <Card className="lg:px-2 shadow-none border-none">
        <CardHeader className="px-0">
          <div className="flex justify-between items-center">
            <CardTitle>Gestion des Filières</CardTitle>
            <Button onClick={handleCreate}>Ajouter une filière</Button>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <DataTable
            columns={createColumns({
              onEdit: handleEdit,
              onDelete: handleDelete,
              onToggleStatus: handleToggleStatus,
            })}
            data={majors}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      <MajorDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleFormSubmit}
        major={selectedMajor}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer cette filière ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La filière sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}