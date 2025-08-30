"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Calendar, Receipt } from "lucide-react";
import { useUsers } from '@/hooks/useUsers';
import { useMajors } from '@/hooks/useMajors';
import { useSessions } from '@/hooks/useSessions';
import { statisticServices } from '@/services/statisticsService';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminDashboard() {
    const { getUsers } = useUsers();
    const { data: majors, isLoading: isLoadingMajors } = useMajors();
    const { getSessions } = useSessions();
    const { data: sessions, isLoading: isLoadingSessions } = getSessions;
    const { data: users, isLoading: isLoadingUsers } = getUsers;

    const [totalPayments, setTotalPayments] = useState(0);
    const [isLoadingPayments, setIsLoadingPayments] = useState(true);

    useEffect(() => {
        if (sessions) {
            const fetchAllStats = async () => {
                try {
                    setIsLoadingPayments(true);
                    const promises = sessions.map(session => 
                        statisticServices.getStatisticsDetail(session.id)
                            .catch(error => {
                                // If stats not found for a session, treat received amount as 0
                                if (error.response && error.response.status === 404) {
                                    return { receivedAmount: 0 };
                                }
                                // For other errors, re-throw to be caught by the outer catch block
                                throw error;
                            })
                    );
                    const results = await Promise.all(promises);
                    const total = results.reduce((acc, stat) => acc + (stat.receivedAmount || 0), 0);
                    setTotalPayments(total);
                } catch (error) {
                    console.error("Failed to fetch statistics", error);
                } finally {
                    setIsLoadingPayments(false);
                }
            };
            fetchAllStats();
        }
    }, [sessions]);

    const isLoading = isLoadingUsers || isLoadingMajors || isLoadingSessions || isLoadingPayments;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Tableau de bord Administrateur</h1>
                <p className="text-muted-foreground">Gérez la plateforme d&apos;inscription : utilisateurs, filières, sessions, paiements et statistiques.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total utilisateurs</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoadingUsers ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{users?.length ?? 0}</div>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Filières</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoadingMajors ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{majors?.length ?? 0}</div>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Sessions</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         {isLoadingSessions ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{sessions?.length ?? 0}</div>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Paiements</CardTitle>
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoadingPayments ? <Skeleton className="h-8 w-32" /> : <div className="text-2xl font-bold">{formatCurrency(totalPayments, "XAF")}</div>}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}