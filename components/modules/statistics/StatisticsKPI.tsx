
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, CheckCircle, XCircle, TrendingUp, TrendingDown } from "lucide-react";
import { StatisticsDetail } from "@/types";
import { formatCurrency, DEFAULT_CURRENCY } from "@/lib/utils";

interface StatisticsKPIProps {
  statistics: StatisticsDetail;
}

export function StatisticsKPI({ statistics }: StatisticsKPIProps) {
  const paymentRate = statistics.applicationCount > 0
    ? (statistics.completedPaymentsCount / statistics.applicationCount) * 100
    : 0;

  const approvalRate = statistics.applicationCount > 0
    ? (statistics.approvedApplicationsCount / statistics.applicationCount) * 100
    : 0;

  const kpiCards = [
    {
      title: "Total Candidatures",
      value: statistics.applicationCount.toLocaleString(),
      description: "Candidatures soumises",
      icon: Users,
      trend: null,
      color: "text-blue-600",
    },
    {
      title: "Montant Attendu",
      value: formatCurrency(statistics.expectedAmount, DEFAULT_CURRENCY),
      description: `${statistics.registrationFee.toLocaleString()} ${DEFAULT_CURRENCY} par candidature`,
      icon: DollarSign,
      trend: null,
      color: "text-purple-600",
    },
    {
      title: "Montant Collecté",
      value: formatCurrency(statistics.completedPaymentsAmount, DEFAULT_CURRENCY),
      description: `${statistics.completedPaymentsCount} paiements (${paymentRate.toFixed(1)}%)`,
      icon: CheckCircle,
      trend: paymentRate >= 70 ? "up" : "down",
      color: "text-green-600",
    },
    {
      title: "Taux d'Approbation",
      value: `${approvalRate.toFixed(1)}%`,
      description: `${statistics.approvedApplicationsCount} approuvées`,
      icon: TrendingUp,
      trend: approvalRate >= 80 ? "up" : "down",
      color: "text-emerald-600",
    },
  ];

  const statusCards = [
    {
      title: "Approuvées",
      value: statistics.approvedApplicationsCount,
      color: "bg-green-100 text-green-800",
      percentage: statistics.applicationCount > 0
        ? ((statistics.approvedApplicationsCount / statistics.applicationCount) * 100).toFixed(1)
        : "0",
    },
    {
      title: "Soumises",
      value: statistics.submittedApplicationsCount,
      color: "bg-blue-100 text-blue-800",
      percentage: statistics.applicationCount > 0
        ? ((statistics.submittedApplicationsCount / statistics.applicationCount) * 100).toFixed(1)
        : "0",
    },
    {
      title: "En Cours",
      value: statistics.inProgressApplicationsCount,
      color: "bg-yellow-100 text-yellow-800",
      percentage: statistics.applicationCount > 0
        ? ((statistics.inProgressApplicationsCount / statistics.applicationCount) * 100).toFixed(1)
        : "0",
    },
    {
      title: "Rejetées",
      value: statistics.rejectedApplicationsCount,
      color: "bg-red-100 text-red-800",
      percentage: (statistics.rejectionRate * 100).toFixed(1),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          const TrendIcon = card.trend === "up" ? TrendingUp : card.trend === "down" ? TrendingDown : null;

          return (
            <Card key={index} className="relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <div className="flex items-center space-x-1">
                  {TrendIcon && (
                    <TrendIcon
                      className={`h-3 w-3 ${
                        card.trend === "up" ? "text-green-500" : "text-red-500"
                      }`}
                    />
                  )}
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Cards avec pourcentages */}
      <div className="grid gap-4 md:grid-cols-4">
        {statusCards.map((card, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold">{card.value}</p>
                    <Badge className={card.color} variant="secondary">
                      {card.percentage}%
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
