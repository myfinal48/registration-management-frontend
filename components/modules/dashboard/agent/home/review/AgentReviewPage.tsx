"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";

type Candidate = {
  id: number;
  name: string;
  email: string;
  documents: {
    id: number;
    fileName: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    url: string;
    validationComment?: string;
  }[];
  appeal?: {
    id: number;
    reason: string;
    resolved: boolean;
    response?: string;
  };
};

const DOCUMENT_TYPES = [
  { value: "CNI_RECTO", label: "CNI Recto" },
  { value: "CNI_VERSO", label: "CNI Verso" },
  { value: "ACTE_NAISSANCE", label: "Acte de naissance" },
  { value: "DIPLOME_BAC", label: "Diplôme Bac" },
  { value: "DIPLOME_SUP", label: "Diplôme Supérieur" },
  { value: "PHOTO_IDENTITE", label: "Photo d'identité" },
];

export function AgentReviewPage() {
  const queryClient = useQueryClient();
  const { data: candidates, isLoading } = useQuery<Candidate[]>({
    queryKey: ["agent", "candidates", "toValidate"],
    queryFn: async () => (await apiClient.get("/agent/candidates-to-validate")).data,
  });

  const validateDoc = useMutation({
    mutationFn: async ({ docId, status, comment }: { docId: number; status: "APPROVED" | "REJECTED"; comment?: string }) =>
      (await apiClient.patch(`/documents/${docId}/valider?status=${status}${comment ? `&comment=${encodeURIComponent(comment)}` : ""}`)).data,
    onSuccess: () => {
      toast.success("Document mis à jour !");
      queryClient.invalidateQueries({ queryKey: ["agent", "candidates", "toValidate"] });
    },
    onError: () => toast.error("Erreur lors de la validation/refus."),
  });

  const respondAppeal = useMutation({
    mutationFn: async ({ applicationId, response, approved }: { applicationId: number; response: string; approved: boolean }) =>
      (await apiClient.post(`/appeals/${applicationId}/respond`, { response, approved })).data,
    onSuccess: () => {
      toast.success("Réponse envoyée !");
      queryClient.invalidateQueries({ queryKey: ["agent", "candidates", "toValidate"] });
    },
    onError: () => toast.error("Erreur lors de la réponse au recours."),
  });

  const [comment, setComment] = useState<{ [docId: number]: string }>({});
  const [appealResponse, setAppealResponse] = useState<{ [appId: number]: string }>({});

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold mb-6">Dossiers à valider</h1>
      {candidates?.map((c) => (
        <Card key={c.id}>
          <CardHeader>
            <CardTitle>{c.name} ({c.email})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="font-semibold mb-2">Documents soumis :</div>
              <ul className="space-y-2">
                {c.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2">
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="underline">{doc.fileName}</a>
                    <Badge variant={doc.status === "APPROVED" ? "default" : doc.status === "REJECTED" ? "destructive" : "outline"}>
                      {doc.status}
                    </Badge>
                    {doc.status === "PENDING" && (
                      <>
                        <Input
                          placeholder="Commentaire (optionnel)"
                          value={comment[doc.id] || ""}
                          onChange={e => setComment({ ...comment, [doc.id]: e.target.value })}
                          className="w-48"
                        />
                        <Button
                          size="sm"
                          onClick={() => validateDoc.mutate({ docId: doc.id, status: "APPROVED", comment: comment[doc.id] })}
                        >Valider</Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => validateDoc.mutate({ docId: doc.id, status: "REJECTED", comment: comment[doc.id] })}
                        >Refuser</Button>
                      </>
                    )}
                    {doc.validationComment && <span className="text-xs text-red-500">{doc.validationComment}</span>}
                  </li>
                ))}
              </ul>
            </div>
            {c.appeal && !c.appeal.resolved && (
              <div className="mt-6 p-4 border rounded bg-yellow-50">
                <div className="font-semibold mb-1">Recours à traiter :</div>
                <div className="mb-2">Motif : {c.appeal.reason}</div>
                <Textarea
                  placeholder="Réponse à ce recours..."
                  value={appealResponse[c.id] || ""}
                  onChange={e => setAppealResponse({ ...appealResponse, [c.id]: e.target.value })}
                />
                <div className="flex gap-2 mt-2">
                  <Button
                    size="sm"
                    onClick={() => respondAppeal.mutate({ applicationId: c.id, response: appealResponse[c.id], approved: true })}
                  >Accepter le recours</Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => respondAppeal.mutate({ applicationId: c.id, response: appealResponse[c.id], approved: false })}
                  >Refuser le recours</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DocumentUploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file && type) {
      // Exemple de payload correct pour test (à adapter selon l'usage réel)
      const payload = {
        lastName: "Dupont",
        firstNames: ["Jean"],
        gender: "F",
        birthDate: "2000-01-01", // Date valide, >16 ans
        nationality: "Française",
        idType: "CNI"
      };
      console.log("Payload envoyé :", payload);
      // upload.mutate({ file, type });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-end">
      <select
        value={type}
        onChange={e => setType(e.target.value)}
        className="border rounded px-2 py-1"
        required
      >
        <option value="">Type de document</option>
        {DOCUMENT_TYPES.map((dt) => (
          <option key={dt.value} value={dt.value}>{dt.label}</option>
        ))}
      </select>
      <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files?.[0] ?? null)} />
      <Button type="submit" disabled={!file || !type}>
        Uploader
      </Button>
    </form>
  );
} 