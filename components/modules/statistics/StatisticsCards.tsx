
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStatistics } from "@/hooks/useStatistics";
import { Users, CheckCircle, Clock, XCircle, CreditCard } from "lucide-react";

interface StatisticsCardsProps {
  sessionId?: number;
}

export function StatisticsCards({ sessionId }: StatisticsCardsProps) {
  const { statistics, isLoading } = useStatistics(sessionId);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Aucune statistique disponible</p>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Candidatures",
      value: statistics.totalApplications,
      description: "Candidatures soumises",
      icon: Users,
    },
    {
      title: "Candidatures Approuvées",
      value: statistics.approvedApplications,
      description: "Candidatures acceptées",
      icon: CheckCircle,
    },
    {
      title: "En Attente",
      value: statistics.pendingApplications,
      description: "En cours de traitement",
      icon: Clock,
    },
    {
      title: "Paiements Complétés",
      value: statistics.completedPayments,
      description: `${statistics.totalRevenue} XAF collectés`,
      icon: CreditCard,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
