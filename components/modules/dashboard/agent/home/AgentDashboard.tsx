"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, BarChart3 } from "lucide-react";
import { useAssignedApplications } from "@/hooks/useApplication";
import { Skeleton } from "@/components/ui/skeleton";

export function AgentDashboard() {
    const { data: applications = [], isLoading } = useAssignedApplications();

    const stats = {
        toValidate: applications.filter(app => app.applicationStatus === 'SUBMITTED').length,
        validated: applications.filter(app => ['APPROVED', 'PAID'].includes(app.applicationStatus)).length,
    };

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Tableau de bord Agent</h1>
                <p className="text-muted-foreground">Validez les dossiers des candidats et suivez les dossiers en attente.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Dossiers à valider</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.toValidate}</div>
                        <p className="text-xs text-muted-foreground">En attente de votre validation</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Dossiers validés</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.validated}</div>
                        <p className="text-xs text-muted-foreground">Traités par vos soins</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

const DashboardSkeleton = () => (
    <div className="space-y-6">
        <div>
            <Skeleton className="h-9 w-72" />
            <Skeleton className="h-5 w-96 mt-2" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-8 w-12" />
                    <Skeleton className="h-4 w-40 mt-1" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-8 w-12" />
                    <Skeleton className="h-4 w-32 mt-1" />
                </CardContent>
            </Card>
        </div>
    </div>
);