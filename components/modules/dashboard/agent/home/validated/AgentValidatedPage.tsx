"use client"

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/axios";

type Candidate = {
  id: number;
  name: string;
  email: string;
  documents: {
    id: number;
    fileName: string;
    status: "APPROVED";
    url: string;
  }[];
};

export function AgentValidatedPage() {
  const { data: candidates, isLoading } = useQuery<Candidate[]>({
    queryKey: ["agent", "candidates", "validated"],
    queryFn: async () => (await apiClient.get("/agent/candidates-validated")).data,
  });

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold mb-6">Dossiers validés</h1>
      {candidates?.map((c) => (
        <Card key={c.id}>
          <CardHeader>
            <CardTitle>{c.name} ({c.email})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="font-semibold mb-2">Documents validés :</div>
              <ul className="space-y-2">
                {c.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2">
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="underline">{doc.fileName}</a>
                    <Badge variant="default">Validé</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
} 