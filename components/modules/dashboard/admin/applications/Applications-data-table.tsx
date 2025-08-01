"use client"

import {
  type ColumnDef,
  type Column,
  type Row,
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
import { ArrowUpDown, ChevronDown, MoreHorizontal, FileText, Clock, CheckCircle, XCircle, Users } from "lucide-react"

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
import type { User, Major, Session } from "@/types"
import { formatDate } from "@/lib/utils"
import React from "react"


const applicationStatusConfig: { [key: string]: { label: string; icon: React.ElementType; color: string } } = {
  SUBMITTED: { label: "Soumise", icon: FileText, color: "bg-blue-100 text-blue-800" },
  IN_PROGRESS: { label: "En cours", icon: Clock, color: "bg-yellow-100 text-yellow-800" },
  APPROVED: { label: "Approuvée", icon: CheckCircle, color: "bg-green-100 text-green-800" },
  REJECTED: { label: "Rejetée", icon: XCircle, color: "bg-red-100 text-red-800" },
  PAID: { label: "Payée", icon: CheckCircle, color: "bg-emerald-100 text-emerald-800" },
}


interface GetColumnsProps {
  agents: User[]
  users: User[]
  majors: Major[]
  sessions: Session[]
  onViewApplication: (application: Application) => void
  onStatusChange: (applicationId: number, newStatus: string) => void
  onAgentAssignment: (applicationId: number, agentId: number) => void
  onOpenReassignmentModal: (application: Application) => void
  onResetSteps: (userId: number) => void
  onRevertApplication: (userId: number) => void
  onDeleteApplication: (applicationId: number) => void
}

const UserCell = ({ userId, users }: { userId: number | null | undefined; users: User[] }) => {
  if (!userId) {
    return <div>Non assigné</div>
  }
  const user = users.find((u) => u.id === userId)

  return (
    <div>
      <div className="font-medium">
        {user ? `${user.firstName} ${user.lastName}` : `User ID: ${userId}`}
      </div>
      <div className="text-sm text-muted-foreground">{user?.email}</div>
    </div>
  )
}

const MajorCell = ({ majorId, majors }: { majorId: number | null | undefined; majors: Major[] }) => {
  if (!majorId) {
    return <div>Non assigné</div>
  }
  const major = majors.find((m) => m.id === majorId)

  return (
    <div>
      <div className="font-medium">
        {major ? `${major.name}` : `Major ID: ${majorId}`}
      </div>
    </div>
  )
}

const SessionCell = ({ sessionId, sessions }: { sessionId: number | null | undefined; sessions: Session[] }) => {
  if (!sessionId) {
    return <div>Non assigné</div>
  }
  const session = sessions.find((s) => s.id === sessionId)

  return (
    <div>
      <div className="font-medium">
        {session ? `${session.name}` : `Session ID: ${sessionId}`}
      </div>
    </div>
  )
}

const getColumns = ({
  users,
  majors,
  sessions,
  onViewApplication,
  onStatusChange,
  onOpenReassignmentModal,
  onResetSteps,
  onRevertApplication,
  onDeleteApplication,
}: GetColumnsProps): ColumnDef<Application>[] => [
  {
    id: "select",
    header: ({ table }: { table: ReturnType<typeof useReactTable<Application>> }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }: { row: Row<Application> }) => (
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
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        ID
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => <div className="font-medium">{row.getValue("id")}</div>,
  },
  {
    accessorKey: "user",
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Candidat
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => <UserCell userId={row.original.userId} users={users} />,
    sortingFn: (rowA: Row<Application>, rowB: Row<Application>) => {
      const userA = users.find((u) => u.id === rowA.original.userId)
      const userB = users.find((u) => u.id === rowB.original.userId)
      const nameA = userA ? `${userA.firstName} ${userA.lastName}` : ""
      const nameB = userB ? `${userB.firstName} ${userB.lastName}` : ""
      return nameA.localeCompare(nameB)
    },
    filterFn: (row: Row<Application>, id: string, value: string) => {
      const user = users.find((u) => u.id === row.original.userId)
      if (!user) return false
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase()
      const email = user.email.toLowerCase()
      const searchValue = value.toLowerCase()
      return fullName.includes(searchValue) || email.includes(searchValue)
    },
  },
  {
    accessorKey: "applicationStatus",
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Statut
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => {
      const status: string = row.getValue("applicationStatus")
      const statusConfig = applicationStatusConfig[status]

      if (!statusConfig) {
        return <Badge>{status}</Badge>
      }

      return <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
    },
  },
  {
    accessorKey: "assignedAgent",
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Agent
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => <UserCell userId={row.original.assignedAgentId} users={users} />,
    sortingFn: (rowA: Row<Application>, rowB: Row<Application>) => {
      const userA = users.find((u) => u.id === rowA.original.assignedAgentId)
      const userB = users.find((u) => u.id === rowB.original.assignedAgentId)
      const nameA = userA ? `${userA.firstName} ${userA.lastName}` : ""
      const nameB = userB ? `${userB.firstName} ${userB.lastName}` : ""
      return nameA.localeCompare(nameB)
    },
  },
  {
    accessorKey: "session",
    header: "Session",
    cell: ({ row }: { row: Row<Application> }) => <SessionCell sessionId={row.original.sessionId} sessions={sessions} />,
    filterFn: (row: Row<Application>, id: string, value: number[]) => {
      const sessionId = row.original.sessionId;
      return sessionId ? value.includes(sessionId) : false;
    },
  },
  {
    accessorKey: "primaryMajorId",
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Filière principale
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => <MajorCell majorId={row.original.primaryMajorId} majors={majors} />,
    sortingFn: (rowA: Row<Application>, rowB: Row<Application>) => {
      const majorA = majors.find((m) => m.id === rowA.original.primaryMajorId)
      const majorB = majors.find((m) => m.id === rowB.original.primaryMajorId)
      const nameA = majorA ? majorA.name : ""
      const nameB = majorB ? majorB.name : ""
      return nameA.localeCompare(nameB)
    },
  },
  {
    accessorKey: "submissionDate",
    header: ({ column }: { column: Column<Application> }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Date soumission
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }: { row: Row<Application> }) => <div>{formatDate(row.getValue("submissionDate"))}</div>,
  },
  {
    id: "progress",
    header: "Progression",
    cell: ({ row }: { row: Row<Application> }) => {
      const getStepStatus = (stepNumber: number, application: Application) => {
        if (application.applicationStatus === "SUBMITTED") {
          return "VALIDATED"
        } else if (application.applicationStatus === "IN_PROGRESS") {
          if (stepNumber <= 2) return "VALIDATED"
          if (stepNumber === 3) return "IN_PROGRESS"
          return "NOT_STARTED"
        } else if (application.applicationStatus === "APPROVED" || application.applicationStatus === "PAID") {
          return "VALIDATED"
        }
        return "NOT_STARTED"
      }
      
      const calculateProgress = (application: Application) => {
        const totalSteps = 4
        let completedSteps = 0
        
        for (let i = 1; i <= totalSteps; i++) {
          if (getStepStatus(i, application) === "VALIDATED") completedSteps++
        }
        
        return Math.round((completedSteps / totalSteps) * 100)
      }
      
      const progress = calculateProgress(row.original)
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
    cell: ({ row }: { row: Row<Application> }) => {
      const application = row.original

      return (
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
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
              <DropdownMenuItem onClick={() => onOpenReassignmentModal(application)}>
                <Users className="h-4 w-4 mr-2" />
                {application.assignedAgentId ? "Réassigner agent" : "Assigner agent"}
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

interface ApplicationsDataTableProps<TData, TValue> {
  data: TData[];
  columns: ColumnDef<TData, TValue>[];
  agents: User[];
  users: User[];
  majors: Major[];
  isLoading: boolean;
  onViewApplication: (application: Application) => void;
  onStatusChange: (applicationId: number, newStatus: string) => void;
  onAgentAssignment: (applicationId: number, agentId: number) => void;
  onOpenReassignmentModal: (application: Application) => void;
  onResetSteps: (userId: number) => void;
  onRevertApplication: (userId: number) => void;
  onDeleteApplication: (applicationId: number) => void;
}

export function ApplicationsDataTable<TData extends Application, TValue>({
  data,
  agents,
  users,
  majors,
  isLoading,
  onViewApplication,
  onStatusChange,
  onAgentAssignment,
  onOpenReassignmentModal,
  onResetSteps,
  onRevertApplication,
  onDeleteApplication,
  sessions,
}: Omit<ApplicationsDataTableProps<TData, TValue>, "columns"> & { sessions: Session[] }) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [selectedStatus, setSelectedStatus] = React.useState("all")
  const [selectedAgent, setSelectedAgent] = React.useState("ALL")

  const columns = React.useMemo(
    () =>
      getColumns({
        agents,
        users,
        majors,
        sessions,
        onViewApplication,
        onStatusChange,
        onAgentAssignment,
        onOpenReassignmentModal,
        onResetSteps,
        onRevertApplication,
        onDeleteApplication,
      }),
    [agents, users, majors, sessions, onViewApplication, onStatusChange, onAgentAssignment, onOpenReassignmentModal, onResetSteps, onRevertApplication, onDeleteApplication]
  );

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
  });

  React.useEffect(() => {
    const column = table.getColumn("applicationStatus");
    if (column) {
      if (selectedStatus === "all") {
        column.setFilterValue(undefined);
      } else {
        column.setFilterValue(selectedStatus);
      }
    }
  }, [selectedStatus, table]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>📋 Liste des candidatures</CardTitle>
          <CardDescription>Chargement des données...</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-8">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 animate-spin" />
            <span>Chargement...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>📋 Liste des candidatures</CardTitle>
        <CardDescription>{table.getRowModel().rows?.length} candidature(s) trouvée(s)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full">
          <div className="flex items-center py-4 gap-4">
            <Input
              placeholder="Filtrer par nom de candidat..."
              value={(table.getColumn("user")?.getFilterValue() as string) ?? ""}
              onChange={(event) => table.getColumn("user")?.setFilterValue(event.target.value)}
              className="max-w-sm"
            />
             <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="SUBMITTED">SUBMITTED</SelectItem>
                  <SelectItem value="IN_PROGRESS">IN_PROGRESS</SelectItem>
                  <SelectItem value="APPROVED">APPROVED</SelectItem>
                  <SelectItem value="REJECTED">REJECTED</SelectItem>
                  <SelectItem value="PAID">PAID</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrer par agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les agents</SelectItem>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id.toString()}>
                      {agent.firstName} {agent.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
