import { ColumnDef } from "@tanstack/react-table";
import { Session } from "@/types/session";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ArrowUpDown } from "lucide-react";
import * as React from "react";

export function columns({ onEdit, onDelete }: {
  onEdit: (session: Session) => void;
  onDelete: (session: Session) => void;
}): ColumnDef<Session>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Session <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      accessorKey: "year",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Année <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      accessorKey: "startDate",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Début <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => new Date(row.getValue("startDate")).toLocaleDateString(),
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      accessorKey: "endDate",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Fin <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => new Date(row.getValue("endDate")).toLocaleDateString(),
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      accessorKey: "registrationFee",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>{"Frais d'inscription"}<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => `${row.getValue("registrationFee")} XF`,
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      accessorKey: "isActive",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Active <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => row.getValue("isActive") ? "Oui" : "Non",
      enableSorting: true,
      enableColumnFilter: true,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const session = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onEdit(session)}>Modifier</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDelete(session)} className="text-red-600">Supprimer</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
