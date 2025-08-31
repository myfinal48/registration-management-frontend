"use client";

import * as React from "react";
import { useCallback } from "react";
import {
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronDown, ArrowUpDown, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Application } from "@/types/application";
import type { Session } from "@/types/session";
import type { Major } from "@/types/major";
import type { User } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Map status to label & color
const statusConfig: Record<string, { label: string; color: string }> = {
  IN_PROGRESS: { label: "En cours", color: "bg-yellow-100 text-yellow-800" },
  SUBMITTED: { label: "Soumise", color: "bg-blue-100 text-blue-800" },
  APPROVED: { label: "Approuvée", color: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejetée", color: "bg-red-100 text-red-800" },
  PAID: { label: "Payée", color: "bg-emerald-100 text-emerald-800" },
};

interface Props {
  data: Application[];
  users: User[];
  sessions: Session[];
  majors: Major[];
  isLoading?: boolean;
  onViewApplication: (application: Application) => void;
  onApprove: (app: Application) => void;
  onReject: (app: Application) => void;
}

export function AgentApplicationsDataTable({
  data,
  users,
  sessions,
  majors,
  isLoading,
  onViewApplication,
  onApprove,
  onReject,
}: Props) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = React.useState("");

  const resolveUser = useCallback((id?: number | null) => users.find((u) => u.id === id), [users]);
  const resolveSession = useCallback((id?: number | null) => sessions.find((s) => s.id === id), [sessions]);
  const resolveMajor = useCallback((id?: number | null) => majors.find((m) => m.id === id), [majors]);

  const columns = React.useMemo<ColumnDef<Application>[]>(() => [
    {
      id: "candidat",
      accessorKey: "userId",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Candidat <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => {
        const user = resolveUser(row.original.userId);
        return user ? (
          <div>
            <div className="font-medium">{user.firstName} {user.lastName}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
          </div>
        ) : (
          <span>#{row.original.userId}</span>
        );
      },
      filterFn: (row, id, value) => {
        const user = resolveUser(row.original.userId);
        if (!user) return false;
        const searchVal = (value as string).toLowerCase();
        return `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchVal) || user.email.toLowerCase().includes(searchVal);
      },
    },
    {
      id: "session",
      accessorKey: "sessionId",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Session <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => <span>{resolveSession(row.original.sessionId)?.name || `#${row.original.sessionId}`}</span>,
    },
    {
      id: "statut",
      accessorKey: "applicationStatus",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Statut <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => {
        const status = row.original.applicationStatus;
        const cfg = statusConfig[status] ?? { label: status, color: "" };
        return <Badge className={cfg.color}>{cfg.label}</Badge>;
      },
    },
    {
      accessorKey: "submissionDate",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Soumise le <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => row.original.submissionDate ? format(new Date(row.original.submissionDate), "dd MMM yyyy", { locale: fr }) : "-",
    },
    {
      id: "filierePrincipale",
      accessorKey: "primaryMajorId",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Filière principale <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => <span>{resolveMajor(row.original.primaryMajorId)?.name || "-"}</span>,
    },
    {
      id: "filiereSecondaire",
      accessorKey: "secondaryMajorId",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Filière secondaire <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => <span>{resolveMajor(row.original.secondaryMajorId)?.name || "-"}</span>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const app = row.original;
        const canApprove = app.applicationStatus !== "APPROVED";
        const canReject = app.applicationStatus === "APPROVED";
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onViewApplication(app)}>Voir détails</DropdownMenuItem>
              {canApprove && <DropdownMenuItem onClick={() => onApprove(app)}>Approuver</DropdownMenuItem>}
              {canReject && <DropdownMenuItem onClick={() => onReject(app)}>Rejeter</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }
  ], [onViewApplication, onApprove, onReject, resolveUser, resolveSession, resolveMajor]);

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { sorting, columnFilters, columnVisibility, globalFilter },
    onColumnVisibilityChange: setColumnVisibility,
    
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, columnId, filterValue) => {
      const searchVal = String(filterValue).toLowerCase();
      const app = row.original;
      const user = resolveUser(app.userId);
      const session = resolveSession(app.sessionId);
      const primaryMajor = resolveMajor(app.primaryMajorId);
      const secondaryMajor = resolveMajor(app.secondaryMajorId);
      const searchable = [
        app.id,
        app.applicationStatus,
        app.submissionDate,
        user?.firstName,
        user?.lastName,
        user?.email,
        session?.name,
        primaryMajor?.name,
        secondaryMajor?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchable.includes(searchVal);
    },
  });

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-center py-4 gap-2 w-full">
        <Input placeholder="Rechercher…" value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} className="w-full sm:max-w-xs" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto w-full sm:w-auto">Colonnes <ChevronDown /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table.getAllColumns().filter((c) => c.getCanHide()).map((column) => (
              <DropdownMenuCheckboxItem key={column.id} className="capitalize" checked={column.getIsVisible()} onCheckedChange={(val) => column.toggleVisibility(!!val)}>
                {column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">Chargement…</TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">Aucun résultat.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Précédent</Button>
        <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Suivant</Button>
      </div>
    </div>
  );
}
