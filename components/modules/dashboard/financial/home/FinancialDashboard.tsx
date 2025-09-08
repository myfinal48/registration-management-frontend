"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, BarChart3, Calendar } from "lucide-react"
import { useSessions } from "@/hooks/useSessions"
import { useStatistics } from "@/hooks/useStatistics"
import { useEffect, useMemo, useState } from "react"
import { formatCurrency } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

export function FinancialDashboard() {
    const [sessionId, setSessionId] = useState<number | undefined>(undefined)
    const { getSessions, getActiveSessions } = useSessions()
    const { data: sessions, isLoading: loadingSessions } = getSessions
    const { data: activeSessions } = getActiveSessions
    const { getStatisticsDetail } = useStatistics({ sessionId })
    const { data: stats, isLoading: loadingStats } = getStatisticsDetail

    useEffect(() => {
        if (!sessionId && activeSessions && activeSessions.length > 0) {
            const mostRecent = activeSessions.reduce((latest, current) => {
                const latestDate = new Date(latest.startDate)
                const currentDate = new Date(current.startDate)
                return currentDate > latestDate ? current : latest
            })
            setSessionId(mostRecent.id)
        }
    }, [activeSessions, sessionId])

    const paidAmount = useMemo(() => {
        return stats?.completedPaymentsAmount ? Number(stats.completedPaymentsAmount) : 0
    }, [stats])

    const pendingTransactions = useMemo(() => {
        // Candidatures en attente de paiement = candidatures approuvées
        return stats?.approvedApplicationsCount ?? 0
    }, [stats])

    const totalSessions = useMemo(() => sessions?.length ?? 0, [sessions])

    const isLoading = loadingSessions || (sessionId && loadingStats)

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Tableau de bord Analyste Financier</h1>
                <p className="text-muted-foreground">Suivez les paiements, validez les transactions et analysez les statistiques financières des admissions.</p>
                {stats?.sessionName && (
                    <p className="text-sm text-muted-foreground mt-1">Session: {stats.sessionName} ({stats.sessionYear})</p>
                )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Montant payé</CardTitle>
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                          <>
                            <Skeleton className="h-7 w-40" />
                            <Skeleton className="h-3 w-28 mt-2" />
                          </>
                        ) : (
                          <>
                            <div className="text-2xl font-bold">{formatCurrency(paidAmount)}</div>
                            <p className="text-xs text-muted-foreground">Total des paiements validés</p>
                          </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Transactions en attente</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                          <>
                            <Skeleton className="h-7 w-16" />
                            <Skeleton className="h-3 w-28 mt-2" />
                          </>
                        ) : (
                          <>
                            <div className="text-2xl font-bold">{pendingTransactions}</div>
                            <p className="text-xs text-muted-foreground">Candidatures approuvées</p>
                          </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Sessions</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                          <>
                            <Skeleton className="h-7 w-12" />
                            <Skeleton className="h-3 w-40 mt-2" />
                          </>
                        ) : (
                          <>
                            <div className="text-2xl font-bold">{totalSessions}</div>
                            <p className="text-xs text-muted-foreground">Nombre total de sessions</p>
                          </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}