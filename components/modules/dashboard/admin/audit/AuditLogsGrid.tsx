"use client"

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  Row,
  HeaderGroup,
  Cell,
  VisibilityState,
} from "@tanstack/react-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ArrowUpDown, ChevronDown } from "lucide-react"
import type { AuditLog } from "@/types/audit"

export function AuditLogsGrid({ auditLogs }: { auditLogs: AuditLog[] }) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  const columns = React.useMemo<ColumnDef<AuditLog>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Tout sélectionner"
          />
        ),
        cell: ({ row }: { row: Row<AuditLog> }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Sélectionner la ligne"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "id",
        header: "ID",
        cell: ({ row }: { row: Row<AuditLog> }) => row.getValue("id"),
      },
      {
        accessorKey: "timestamp",
        header: "Horodatage",
        cell: ({ row }: { row: Row<AuditLog> }) => new Date(row.getValue("timestamp")).toLocaleString("fr-FR"),
      },
      {
        accessorKey: "userFirstName",
        header: "Prénom",
        cell: ({ row }: { row: Row<AuditLog> }) => row.getValue("userFirstName"),
      },
      {
        accessorKey: "userLastName",
        header: "Nom",
        cell: ({ row }: { row: Row<AuditLog> }) => row.getValue("userLastName"),
      },
      {
        accessorKey: "userRole",
        header: "Rôle",
        cell: ({ row }: { row: Row<AuditLog> }) => row.getValue("userRole"),
      },
      {
        accessorKey: "actionType",
        header: "Type d'action",
        cell: ({ row }: { row: Row<AuditLog> }) => {
          const actionType = String(row.getValue("actionType"));
          const getActionTypeColor = (actionType: string) => {
            switch (actionType) {
              case "LOGIN":
                return "bg-blue-100 text-blue-800 border border-blue-200 px-2 py-1 rounded text-xs font-semibold dark:bg-blue-900 dark:text-blue-200 dark:border-blue-700";
              case "PAYMENT":
                return "bg-green-100 text-green-800 border border-green-200 px-2 py-1 rounded text-xs font-semibold dark:bg-green-900 dark:text-green-200 dark:border-green-700";
              case "DOCUMENT_VALIDATION":
                return "bg-purple-100 text-purple-800 border border-purple-200 px-2 py-1 rounded text-xs font-semibold dark:bg-purple-900 dark:text-purple-200 dark:border-purple-700";
              case "STEP_REJECTION":
                return "bg-red-100 text-red-800 border border-red-200 px-2 py-1 rounded text-xs font-semibold dark:bg-red-900 dark:text-red-200 dark:border-red-700";
              case "APPEAL":
                return "bg-orange-100 text-orange-800 border border-orange-200 px-2 py-1 rounded text-xs font-semibold dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700";
              case "EXPORT_DOWNLOAD":
                return "bg-indigo-100 text-indigo-800 border border-indigo-200 px-2 py-1 rounded text-xs font-semibold dark:bg-indigo-900 dark:text-indigo-200 dark:border-indigo-700";
              case "SESSION_CREATION":
                return "bg-cyan-100 text-cyan-800 border border-cyan-200 px-2 py-1 rounded text-xs font-semibold dark:bg-cyan-900 dark:text-cyan-200 dark:border-cyan-700";
              case "DOCUMENT_SUBMISSION":
                return "bg-yellow-100 text-yellow-800 border border-yellow-200 px-2 py-1 rounded text-xs font-semibold dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-700";
              default:
                return "bg-gray-100 text-gray-800 border border-gray-200 px-2 py-1 rounded text-xs font-semibold dark:bg-gray-900 dark:text-gray-200 dark:border-gray-700";
            }
          };
          return (
            <span className={getActionTypeColor(actionType)}>
              {actionType.replace(/_/g, " ")}
            </span>
          );
        },
      },
      {
        accessorKey: "success",
        header: "Statut",
        cell: ({ row }: { row: Row<AuditLog> }) => {
          const isSuccess = row.getValue("success");
          return (
            <span
              className={
                isSuccess
                  ? "bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold"
                  : "bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-semibold"
              }
            >
              {isSuccess ? "Succès" : "Échec"}
            </span>
          );
        },
      },
    ],
    []
  )

  const table = useReactTable({
    data: React.useMemo(() => auditLogs || [], [auditLogs]),
    columns,
    state: { sorting, globalFilter, columnVisibility, rowSelection },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, columnId, filterValue) => {
      // Simple global filter: check if any cell includes the filter value
      return Object.values(row.original).some((value: unknown) =>
        String(value).toLowerCase().includes(String(filterValue).toLowerCase())
      )
    },
  })

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filtrer..."
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Colonnes <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup: HeaderGroup<AuditLog>) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header: import("@tanstack/react-table").Header<AuditLog, unknown>, idx, arr) => {
                  // Remove sort icon for first (checkbox) and last (actions) columns
                  const isFirst = idx === 0;
                  const isLast = idx === arr.length - 1;
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : (
                        header.column.getCanSort() && !isFirst && !isLast ? (
                          <Button
                            variant="ghost"
                            onClick={() => header.column.toggleSorting(header.column.getIsSorted() === "asc")}
                            className="p-0"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row: Row<AuditLog>) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell: Cell<AuditLog, unknown>) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Aucun résultat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="text-muted-foreground flex-1 text-sm">
          {table.getFilteredSelectedRowModel().rows.length} sur {table.getFilteredRowModel().rows.length} ligne(s) sélectionnée(s).
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Précédent
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Suivant
          </Button>
        </div>
      </div>
    </div>
  )
}
