
"use client";

import { useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Search } from "lucide-react";
//import { useApplicationStatus } from "@/hooks/useApplicationStatus";
import {useMyApplications} from "@/hooks/useApplication"
import { SubmitButton } from "@/components/global/submit-button";
import { usePayment } from "@/hooks/usePayment";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

interface PaymentTableData {
  session: string;
  year: string;
  major: string;
  amount: string;
  paymentStatus: string;
  status: string;
}

interface PaymentDataTableProps {
  data: PaymentTableData[];
}

function PaymentButtonInline() {
  const { registrationFee, createPaymentSessionWithAmount, isRedirecting } = usePayment();
  
  const paymentAmount = registrationFee?.amount;
  const currency = registrationFee?.currency || "XAF";
  const isLoading = isRedirecting || createPaymentSessionWithAmount.isPending;

  const handlePayment = () => {
    if (!paymentAmount) {
      toast.error("Montant de paiement non disponible");
      return;
    }
    createPaymentSessionWithAmount.mutate(paymentAmount);
  };

  return (
    <SubmitButton
      onClick={handlePayment}
      loading={isLoading}
      disabled={!paymentAmount}
      label="Payer"
      loadingText="Redirection..."
      size="sm"
      className="w-auto"
    >
      <CreditCard className="mr-1 h-3 w-3" />
      Payer
    </SubmitButton>
  );
}

export function PaymentDataTable({ data }: PaymentDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const columns: ColumnDef<PaymentTableData>[] = [
    {
      accessorKey: "session",
      header: "Session",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("session")}</div>
      ),
    },
    {
      accessorKey: "year",
      header: "Année",
      cell: ({ row }) => (
        <div>{row.getValue("year")}</div>
      ),
    },
    {
      accessorKey: "major",
      header: "Filière",
      cell: ({ row }) => (
        <div>{row.getValue("major")}</div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Montant",
      cell: ({ row }) => (
        <div className="font-semibold">{row.getValue("amount")}</div>
      ),
    },
    {
      accessorKey: "paymentStatus",
      header: "Statut du paiement",
      cell: ({ row }) => {
        const paymentStatus = row.getValue("paymentStatus") as string;
        const isPaid = paymentStatus === "Payé";
        
        return (
          <Badge 
            className={isPaid ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
          >
            {paymentStatus}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const paymentStatus = row.getValue("paymentStatus") as string;
        const applicationStatus = row.original.status;
        const isPaid = paymentStatus === "Payé";
        const isApproved = applicationStatus === "approved";
        
        return (
          <div className="flex gap-2">
            {!isPaid && isApproved ? (
              <PaymentButtonInline />
            ) : isPaid ? (
              <Badge className="bg-green-100 text-green-800">
                Payé
              </Badge>
            ) : (
              <Badge variant="outline">
                En attente
              </Badge>
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher une session..."
          value={(table.getColumn("session")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("session")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Aucune donnée disponible.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
