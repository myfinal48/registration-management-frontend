"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ApplicationDetail } from "@/types/statistics"
import { formatCurrency, formatDate } from "@/lib/utils"
import { ApplicationStatus, PaymentStatus } from "@/types"

export const columns: ColumnDef<ApplicationDetail>[] = [
  {
    accessorKey: "userEmail",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "applicationStatus",
    header: "Statut Candidature",
    cell: ({ row }) => {
      const status = row.getValue("applicationStatus") as string
      return (
        <Badge variant={
          status === ApplicationStatus.APPROVED ? "default" : 
          status === ApplicationStatus.REJECTED ? "destructive" : 
          "secondary"
        } className="text-xs">
          {status}
        </Badge>
      )
    },
  },
  {
    accessorKey: "paymentStatus",
    header: "Statut Paiement",
    cell: ({ row }) => {
      const status = (row.getValue("paymentStatus") as string)?.toUpperCase()
      return (
        <Badge variant={
          status == PaymentStatus.COMPLETED ? "default" : 
          status == PaymentStatus.NOT_PAID ? "secondary" : 
          "destructive"} className="text-xs" >

          {status}
        </Badge>
      )
    },
  },
  {
    accessorKey: "paymentAmount",
    header: ({ column }) => {
      return (
        <div className="text-right">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Montant
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const amount = row.getValue("paymentAmount") as number
      return <div className="text-right font-medium">{formatCurrency(amount, "XAF")}</div>
    },
  },
  {
    accessorKey: "paymentDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date Paiement
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const date = row.getValue("paymentDate") as string | null
      return date ? formatDate(date) : "N/A"
    },
  },
]