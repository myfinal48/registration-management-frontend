"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHistoryData } from "@/hooks/useHistoryData";
import { DataTable } from "./data-table";
import { columns } from "./columns";

export function HistoryModule() {
  const { paymentHistory, isLoading } = useHistoryData();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="mb-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Historique des paiements</h1>
        <p className="text-muted-foreground">
          Consultez l'historique complet de vos transactions de paiement
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
          <CardDescription>
            Liste complète de vos transactions avec fonctionnalités de tri et filtrage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={paymentHistory || []} />
        </CardContent>
      </Card>
    </div>
  );
}