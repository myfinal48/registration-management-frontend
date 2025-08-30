"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowUpDown, Eye, MoreHorizontal } from "lucide-react";
import { PaymentDTO } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_CONFIG = {
  COMPLETED: {
    variant: "default" as const,
    className: "bg-green-100 text-green-800",
    text: "Complété"
  },
  PENDING: {
    variant: "secondary" as const,
    className: "bg-yellow-100 text-yellow-800",
    text: "En attente"
  },
  CANCELLED: {
    variant: "destructive" as const,
    className: "bg-red-100 text-red-800",
    text: "Annulé"
  }
};

const getStatusConfig = (status: string) => {
  const normalizedStatus = status.toUpperCase() as keyof typeof STATUS_CONFIG;
  return STATUS_CONFIG[normalizedStatus] || {
    variant: "outline" as const,
    className: "bg-gray-100 text-gray-800",
    text: status
  };
};

export const createColumns = (onViewDetails: (payment: PaymentDTO) => void, applications?: any[]): ColumnDef<PaymentDTO>[] => [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => <span className="font-medium">#{row.getValue("id")}</span>,
  },
  {
    id: "candidateName",
    header: "Candidat",
    cell: ({ row }) => {
      const payment = row.original;
      const application = applications?.find(app => app.id === payment.id) || applications?.[0];
      const candidateName = application?.user ? 
        `${application.user.firstName} ${application.user.lastName}` : 
        'Candidat inconnu';
      return <span className="font-medium">{candidateName}</span>;
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Montant
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = row.getValue("amount") as number;
      const currency = row.original.currency.toUpperCase();
      return (
        <div className="font-semibold">
          {formatCurrency(amount, currency)}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Statut",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      const statusConfig = getStatusConfig(status);
      return (
        <Badge 
          variant={statusConfig.variant}
          className={statusConfig.className}
        >
          {statusConfig.text}
        </Badge>
      );
    },
  },
  {
    accessorKey: "createdDate",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 px-2"
        >
          Date de création
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue("createdDate") as string;
      return formatDate(date);
    },
  },
  {
    accessorKey: "paidDate",
    header: "Date de paiement",
    cell: ({ row }) => {
      const paidDate = row.getValue("paidDate") as string | null;
      return paidDate ? formatDate(paidDate) : "Non payé";
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const payment = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onViewDetails(payment)}>
              <Eye className="mr-2 h-4 w-4" />
              Voir détails
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

// Export par défaut pour compatibilité
export const columns = createColumns(() => {});