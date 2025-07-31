"use client"

import * as React from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, Eye } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Application } from "@/types/application"
import type { User } from "@/types"
import { calculateProgressPercentage, formatDate, getStatusColor } from "@/lib/utils"

interface GetColumnsProps {
  agents: User[]
  onViewApplication: (application: Application) => void
  onStatusChange: (applicationId: number, newStatus: string) => void
  onAgentAssignment: (applicationId: number, agentId: number) => void
  onResetSteps: (userId: number) => void
  onRevertApplication: (userId: number) => void
  onDeleteApplication: (applicationId: number) => void
}

const getColumns = ({
  agents,
  onViewApplication,
  onStatusChange,
  onAgentAssignment,
  onResetSteps,
  onRevertApplication,
  onDeleteApplication,
}: GetColumnsProps): ColumnDef<Application>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "id",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        ID
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">{row.getValue("id")}</div>,
  },
  {
    accessorKey: "user",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Candidat
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const user = row.original.user
      return (
        <div>
          <div className="font-medium">
            {user ? `${user.firstName} ${user.lastName}` : `User ID: ${row.original.userId}`}
          </div>
          <div className="text-sm text-muted-foreground">{user?.email}</div>
        </div>
      )
    },
    sortingFn: (rowA, rowB) => {
      const userA = rowA.original.user
      const userB = rowB.original.user
      const nameA = userA ? `${userA.firstName} ${userA.lastName}` : ""
      const nameB = userB ? `${userB.firstName} ${userB.lastName}` : ""
      return nameA.localeCompare(nameB)
    },
  },
  {
    accessorKey: "applicationStatus",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Statut
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const status: string = row.getValue("applicationStatus")
      return <Badge className={getStatusColor(status)}>{status}</Badge>
    },
  },
  {
    accessorKey: "assignedAgent",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Agent
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const agent = row.original.assignedAgent
      return <div>{agent ? `${agent.firstName} ${agent.lastName}` : "Non assigné"}</div>
    },
    sortingFn: (rowA, rowB) => {
      const agentA = rowA.original.assignedAgent
      const agentB = rowB.original.assignedAgent
      const nameA = agentA ? `${agentA.firstName} ${agentA.lastName}` : ""
      const nameB = agentB ? `${agentB.firstName} ${agentB.lastName}` : ""
      return nameA.localeCompare(nameB)
    },
  },
  {
    accessorKey: "session",
    header: "Session",
    cell: ({ row }) => {
      const session = row.original.session
      return <div>{session?.name || `Session ID: ${row.original.sessionId}`}</div>
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "primaryMajor",
    header: "Filière principale",
    cell: ({ row }) => {
      const major = row.original.primaryMajor
      return <div>{major?.name || "Non sélectionnée"}</div>
    },
  },
  {
    accessorKey: "submissionDate",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Date soumission
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div>{formatDate(row.getValue("submissionDate"))}</div>,
  },
  {
    id: "progress",
    header: "Progression",
    cell: ({ row }) => {
      const progress = calculateProgressPercentage(row.original.steps)
      return (
        <div className="flex items-center gap-2">
          <Progress value={progress} className="w-16" />
          <span className="text-sm">{progress}%</span>
        </div>
      )
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const application = row.original

      return (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onViewApplication(application)}>
            <Eye className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  navigator.clipboard.writeText(application.id.toString())
                  toast.success("ID copié dans le presse-papiers")
                }}
              >
                Copier ID candidature
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onViewApplication(application)}>Voir détails</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onStatusChange(application.id, "APPROVED")}>
                Approuver
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onStatusChange(application.id, "REJECTED")}>Rejeter</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onStatusChange(application.id, "PAID")}>
                Marquer payée
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <div className="flex items-center justify-between w-full">
                  <span>Réassigner agent:</span>
                  <Select
                    value={application.assignedAgentId?.toString() || ""}
                    onValueChange={(value) => onAgentAssignment(application.id, Number(value))}
                  >
                    <SelectTrigger className="w-32 h-6">
                      <SelectValue placeholder="Agent" />
                    </SelectTrigger>
                    <SelectContent>
                      {agents.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id.toString()}>
                          {agent.firstName} {agent.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRevertApplication(application.userId)}>
                Remettre en cours
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onResetSteps(application.userId)}>
                Réinitialiser étapes
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteApplication(application.id)} className="text-red-600">
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]

interface ApplicationsDataTableProps {
  data: Application[]
  agents: User[]
  onViewApplication: (application: Application) => void
  onStatusChange: (applicationId: number, newStatus: string) => void
  onAgentAssignment: (applicationId: number, agentId: number) => void
  onResetSteps: (userId: number) => void
  onRevertApplication: (userId: number) => void
  onDeleteApplication: (applicationId: number) => void
}

export function ApplicationsDataTable({
  data,
  agents,
  onViewApplication,
  onStatusChange,
  onAgentAssignment,
  onResetSteps,
  onRevertApplication,
  onDeleteApplication,
}: Readonly<ApplicationsDataTableProps>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  const columns = React.useMemo(
    () =>
      getColumns({
        agents,
        onViewApplication,
        onStatusChange,
        onAgentAssignment,
        onResetSteps,
        onRevertApplication,
        onDeleteApplication,
      }),
    [agents, onViewApplication, onStatusChange, onAgentAssignment, onResetSteps, onRevertApplication, onDeleteApplication]
  )

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>📋 Liste des candidatures</CardTitle>
        <CardDescription>{data.length} candidature(s) trouvée(s)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full">
          <div className="flex items-center py-4">
            <Input
              placeholder="Filtrer par nom de candidat..."
              value={(table.getColumn("user")?.getFilterValue() as string) ?? ""}
              onChange={(event) => table.getColumn("user")?.setFilterValue(event.target.value)}
              className="max-w-sm"
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto bg-transparent">
                  Colonnes <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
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
            <div className="flex-1 text-sm text-muted-foreground">
              {table.getFilteredSelectedRowModel().rows.length} sur {table.getFilteredRowModel().rows.length} ligne(s)
              sélectionnée(s).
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
              <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                Suivant
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
