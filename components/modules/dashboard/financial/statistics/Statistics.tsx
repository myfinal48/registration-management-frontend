"use client"

import { useState } from "react"
import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SubmitButton } from "@/components/global/submit-button"
import { EmptyState } from "@/components/global/empty-state"
import { LoadingContent } from "@/components/global/loading-content"
import { Download, Calendar, Database } from "lucide-react"
import { useStatistics } from "@/hooks/useStatistics"
import { useSessions } from "@/hooks/useSessions"
import { StatisticsChart, columns, DataTable  } from "@/components/modules/dashboard/financial/statistics"

export function Statistics() {
  const [sessionId, setSessionId] = useState<number | undefined>(undefined)
  
  const { getSessions, getActiveSessions } = useSessions()
  const { getStatisticsDetail, exportComplete, exportDetails } = useStatistics({ sessionId })
  
  const { data: sessions, isLoading: isLoadingSessions } = getSessions
  const { data: activeSessions } = getActiveSessions
  const { data: statisticsDetail, isLoading } = getStatisticsDetail
  
  React.useEffect(() => {
    if (activeSessions && activeSessions.length > 0 && !sessionId) {
      const mostRecentSession = activeSessions.reduce((latest, current) => {
        const latestDate = new Date(latest.startDate)
        const currentDate = new Date(current.startDate)
        return currentDate > latestDate ? current : latest
      })
      setSessionId(mostRecentSession.id)
    }
  }, [activeSessions, sessionId])
  
  if (isLoadingSessions) {
    return <LoadingContent loadingText="Chargement des sessions..." />
  }
  
  if (isLoading && sessionId) {
    return <LoadingContent loadingText="Chargement des statistiques..." />
  }

  
  if (!sessionId && activeSessions && activeSessions.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Statistiques Détaillées</h1>
        </div>
        
        <EmptyState
          icon={Calendar}
          title="Aucune session active"
          description="Il n'y a actuellement aucune session active. Veuillez sélectionner une session dans la liste ci-dessous pour consulter les statistiques."
          action={{
            label: "Sélectionner une session",
            onClick: () => {}
          }}
        />
        
        <Card>
          <CardHeader>
            <CardTitle>Sélection de Session</CardTitle>
          </CardHeader>
          <CardContent>
            <Select onValueChange={(value) => setSessionId(Number(value))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir une session" />
              </SelectTrigger>
              <SelectContent>
                {sessions?.map((session) => (
                  <SelectItem key={session.id} value={session.id.toString()}>
                    {session.name} ({session.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    )
  }
  
  if (!statisticsDetail?.applications) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Statistiques Détaillées</h1>
          </div>
          
          <div className="w-64">
            <Select value={sessionId?.toString()} onValueChange={(value) => setSessionId(Number(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Changer de session" />
              </SelectTrigger>
              <SelectContent>
                {sessions?.map((session) => (
                  <SelectItem key={session.id} value={session.id.toString()}>
                    {session.name} ({session.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <EmptyState
          icon={Database}
          title="Aucune donnée disponible"
          description="Cette session ne contient aucune candidature ou statistique. Les données apparaîtront ici une fois que des candidatures seront soumises."
        />
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Statistiques Détaillées</h1>
        <p className="text-muted-foreground">
          Session: {statisticsDetail.sessionName} ({statisticsDetail.sessionYear})
        </p>
      </div>
      
      <StatisticsChart data={statisticsDetail} />
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Détails des Candidatures</CardTitle>
          <div className="w-64">
            <Select value={sessionId?.toString()} onValueChange={(value) => setSessionId(Number(value))}>
              <SelectTrigger>
                <SelectValue placeholder="Changer de session" />
              </SelectTrigger>
              <SelectContent>
                {sessions?.map((session) => (
                  <SelectItem key={session.id} value={session.id.toString()}>
                    {session.name} ({session.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns} 
            data={statisticsDetail.applications} 
          />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Export des Données</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <SubmitButton 
              onClick={() => exportComplete.mutate(sessionId!)}
              disabled={!sessionId}
              variant="outline"
              loading={exportComplete.isPending}
              type="button"
            >
              <Download className="mr-2 h-4 w-4" />
              Export Complet
            </SubmitButton>
            
            <SubmitButton 
              onClick={() => exportDetails.mutate(sessionId!)}
              disabled={!sessionId}
              variant="outline"
              loading={exportDetails.isPending}
              type="button"
            >
              <Download className="mr-2 h-4 w-4" />
              Export Détaillé
            </SubmitButton>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}