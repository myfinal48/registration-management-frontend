"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  CreditCard,
  Users
} from "lucide-react";

interface ApplicationsStatsProps {
  stats: Record<string, number>;
  isLoading: boolean;
}

const statusConfig = {
  SUBMITTED: {
    label: "Soumises",
    icon: FileText,
    color: "bg-blue-500",
    variant: "secondary" as const
  },
  IN_PROGRESS: {
    label: "En cours",
    icon: Clock,
    color: "bg-yellow-500",
    variant: "outline" as const
  },
  APPROVED: {
    label: "Approuvées",
    icon: CheckCircle,
    color: "bg-green-500",
    variant: "default" as const
  },
  REJECTED: {
    label: "Rejetées",
    icon: XCircle,
    color: "bg-red-500",
    variant: "destructive" as const
  },
  PAID: {
    label: "Payées",
    icon: CreditCard,
    color: "bg-emerald-500",
    variant: "default" as const
  }
};

export function ApplicationsStats({ stats, isLoading }: Readonly<ApplicationsStatsProps>) {
  const totalApplications = Object.values(stats).reduce((sum, count) => sum + count, 0);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={`skeleton-loader-${i}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-12 mb-1" />
              <Skeleton className="h-3 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
      {/* Total */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalApplications}</div>
          <p className="text-xs text-muted-foreground">
            Candidatures
          </p>
        </CardContent>
      </Card>

      {/* Statistiques par statut */}
      {Object.entries(statusConfig).map(([status, config]) => {
        const count = stats[status] || 0;
        const percentage = totalApplications > 0 ? ((count / totalApplications) * 100).toFixed(1) : "0";
        const Icon = config.icon;

        return (
          <Card key={status}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {config.label}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground">
                  {percentage}% du total
                </p>
                <Badge variant={config.variant} className="text-xs">
                  {status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}