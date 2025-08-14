"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DollarSign, CreditCard, Clock } from "lucide-react";
import { formatCurrency, formatDate, DEFAULT_CURRENCY } from "@/lib/utils";

interface ApplicationDetail {
  applicationId: number;
  userId: number;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  applicationStatus: string;
  submissionDate: string;
  paymentStatus: string;
  paymentAmount: number;
  paymentDate: string | null;
}

interface PaymentHistoryProps {
  statistics: {
    completedPaymentsAmount: number;
    expectedAmount: number;
    completedPaymentsCount: number;
    pendingPaymentsCount: number;
    cancelledPaymentsCount?: number;
    pendingPaymentsAmount: number;
    applicationCount: number;
    applications: ApplicationDetail[];
  };
}

type PaymentStatusFilter = "all" | "completed" | "NOT_PAID" | "cancelled";
type ApplicationStatusFilter = "all" | "APPROVED" | "SUBMITTED" | "IN_PROGRESS" | "REJECTED";

const PAYMENT_STATUS_CONFIG = {
  completed: { 
    variant: "default" as const, 
    className: "bg-green-100 text-green-800 border-green-200", 
    text: "Payé" 
  },
  NOT_PAID: { 
    variant: "secondary" as const, 
    className: "bg-gray-100 text-gray-800 border-gray-200", 
    text: "Non payé" 
  },
  cancelled: { 
    variant: "destructive" as const, 
    className: "bg-red-100 text-red-800 border-red-200", 
    text: "Annulé" 
  },
};

const APPLICATION_STATUS_CONFIG = {
  APPROVED: { text: "Approuvé", className: "bg-green-100 text-green-800" },
  SUBMITTED: { text: "Soumis", className: "bg-blue-100 text-blue-800" },
  IN_PROGRESS: { text: "En cours", className: "bg-yellow-100 text-yellow-800" },
  REJECTED: { text: "Rejeté", className: "bg-red-100 text-red-800" },
};

export function PaymentHistory({ statistics }: PaymentHistoryProps) {
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatusFilter>("all");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<ApplicationStatusFilter>("all");

  const paymentStats = [
    {
      title: "Montant Total Reçu",
      value: formatCurrency(statistics.completedPaymentsAmount, DEFAULT_CURRENCY),
      description: `${statistics.completedPaymentsCount} paiements`,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Montant Total Attendu",
      value: formatCurrency(statistics.expectedAmount, DEFAULT_CURRENCY),
      description: `${statistics.applicationCount} candidatures`,
      icon: CreditCard,
      color: "text-blue-600",
    },
    {
      title: "Paiements Complétés",
      value: statistics.completedPaymentsCount,
      description: `${((statistics.completedPaymentsCount / statistics.applicationCount) * 100).toFixed(1)}%`,
      icon: CreditCard,
      color: "text-green-600",
    },
    {
      title: "Paiements En Attente",
      value: statistics.pendingPaymentsCount,
      description: `${formatCurrency(statistics.pendingPaymentsAmount, DEFAULT_CURRENCY)}`,
      icon: Clock,
      color: "text-yellow-600",
    },
  ];

  const filteredApplications = useMemo(() => {
    if (!statistics.applications || !Array.isArray(statistics.applications)) {
      return [];
    }
    return statistics.applications.filter((app) => {
      const matchesPaymentStatus = paymentStatusFilter === "all" || app.paymentStatus === paymentStatusFilter;
      const matchesApplicationStatus = applicationStatusFilter === "all" || app.applicationStatus === applicationStatusFilter;
      return matchesPaymentStatus && matchesApplicationStatus;
    });
  }, [statistics.applications, paymentStatusFilter, applicationStatusFilter]);

  const getApplicationsByPaymentStatus = (status: PaymentStatusFilter) => {
    if (!statistics.applications || !Array.isArray(statistics.applications)) {
      return [];
    }
    if (status === "all") return statistics.applications;
    return statistics.applications.filter(app => app.paymentStatus === status);
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const renderApplicationsTable = (applications: ApplicationDetail[]) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {applications.length} candidature{applications.length > 1 ? 's' : ''}
        </p>
        <Select
          value={applicationStatusFilter}
          onValueChange={(value) => setApplicationStatusFilter(value as ApplicationStatusFilter)}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="APPROVED">Approuvé</SelectItem>
            <SelectItem value="SUBMITTED">Soumis</SelectItem>
            <SelectItem value="IN_PROGRESS">En cours</SelectItem>
            <SelectItem value="REJECTED">Rejeté</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidat</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Statut Candidature</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut Paiement</TableHead>
              <TableHead>Date Paiement</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Aucune candidature ne correspond aux critères
                </TableCell>
              </TableRow>
            ) : (
              applications.map((app) => {
                const paymentConfig = PAYMENT_STATUS_CONFIG[app.paymentStatus as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.NOT_PAID;
                const applicationConfig = APPLICATION_STATUS_CONFIG[app.applicationStatus as keyof typeof APPLICATION_STATUS_CONFIG];
                
                return (
                  <TableRow key={app.applicationId} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(app.userFirstName, app.userLastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {app.userFirstName} {app.userLastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {app.applicationId}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{app.userEmail.replace('mailto:', '')}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={applicationConfig?.className}>
                        {applicationConfig?.text || app.applicationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {app.paymentAmount > 0 ? formatCurrency(app.paymentAmount, DEFAULT_CURRENCY) : "-"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={paymentConfig.variant}
                        className={paymentConfig.className}
                      >
                        {paymentConfig.text}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {app.paymentDate ? (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <div className="text-sm">
                                {formatDate(app.paymentDate)}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{new Date(app.paymentDate).toLocaleString('fr-FR')}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Historique des Paiements</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {paymentStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails des Paiements</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={paymentStatusFilter} onValueChange={(value) => setPaymentStatusFilter(value as PaymentStatusFilter)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">
                Tous ({statistics.applications?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="completed">
                Complétés ({statistics.completedPaymentsCount})
              </TabsTrigger>
              <TabsTrigger value="NOT_PAID">
                En attente ({statistics.pendingPaymentsCount})
              </TabsTrigger>
              <TabsTrigger value="cancelled">
                Annulés ({statistics.cancelledPaymentsCount || 0})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-6">
              {renderApplicationsTable(filteredApplications)}
            </TabsContent>
            
            <TabsContent value="completed" className="mt-6">
              {renderApplicationsTable(getApplicationsByPaymentStatus("completed").filter(app => 
                applicationStatusFilter === "all" || app.applicationStatus === applicationStatusFilter
              ))}
            </TabsContent>
            
            <TabsContent value="NOT_PAID" className="mt-6">
              {renderApplicationsTable(getApplicationsByPaymentStatus("NOT_PAID").filter(app => 
                applicationStatusFilter === "all" || app.applicationStatus === applicationStatusFilter
              ))}
            </TabsContent>
            
            <TabsContent value="cancelled" className="mt-6">
              {renderApplicationsTable(getApplicationsByPaymentStatus("cancelled").filter(app => 
                applicationStatusFilter === "all" || app.applicationStatus === applicationStatusFilter
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}