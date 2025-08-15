"use client"

import { useState } from "react"
import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Loader2, Download } from "lucide-react"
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
  
  // Set active session as default when data loads
  React.useEffect(() => {
    if (activeSessions && activeSessions.length > 0 && !sessionId) {
      setSessionId(activeSessions[0].id)
    }
  }, [activeSessions, sessionId])
  
  if (isLoadingSessions) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des sessions...</span>
      </div>
    )
  }
  
  if (isLoading && sessionId) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des statistiques...</span>
      </div>
    )
  }

  
  // Show loading while determining active session
  if (!sessionId && activeSessions && activeSessions.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Statistiques Détaillées</h1>
          <p className="text-muted-foreground">
            Aucune session active trouvée
          </p>
        </div>
        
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
      <div className="text-center py-8 text-muted-foreground">
        Aucune donnée disponible pour cette session
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Statistiques Détaillées</h1>
          <p className="text-muted-foreground">
            Session: {statisticsDetail.sessionName} ({statisticsDetail.sessionYear})
          </p>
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
      
      <StatisticsChart data={statisticsDetail} />
      
      <Card>
        <CardHeader>
          <CardTitle>Détails des Candidatures</CardTitle>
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
            <Button 
              onClick={() => exportComplete.mutate(sessionId!)}
              disabled={exportComplete.isPending || !sessionId}
              variant="outline"
            >
              {exportComplete.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Complet
            </Button>
            
            <Button 
              onClick={() => exportDetails.mutate(sessionId!)}
              disabled={exportDetails.isPending || !sessionId}
              variant="outline"
            >
              {exportDetails.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Détaillé
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}