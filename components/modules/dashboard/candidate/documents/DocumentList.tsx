import { useApplicationDocuments, useDeleteDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Trash2 } from "lucide-react";
import type { UploadedDocument } from "@/types/document";

function getStatusLabel(status: string) {
  switch (status) {
    case "APPROVED":
      return "Validé";
    case "REJECTED":
      return "Refusé";
    case "PENDING":
    default:
      return "En attente";
  }
}

interface DocumentListProps { applicationId: number }
export function DocumentList({ applicationId }: Readonly<DocumentListProps>) {
  const { data: documents = [], isLoading } = useApplicationDocuments(applicationId);
  const deleteDoc = useDeleteDocument(applicationId);

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div className="space-y-4">
      {documents.map((doc: UploadedDocument) => (
        <div key={doc.id} className="flex items-center justify-between border p-2 rounded">
          <div>
            <div className="font-medium">{doc.fileName}</div>
            <Badge variant={doc.status === "VALIDATED" ? "default" : doc.status === "REJECTED" ? "destructive" : "outline"}>
              {getStatusLabel(doc.status)}
            </Badge>
            {doc.validationComment && <div className="text-xs text-red-500">{doc.validationComment}</div>}
          </div>
          <div className="flex gap-2">
            <Button size="icon" variant="ghost" onClick={() => window.open(`/api/documents/${doc.id}/download`, "_blank")}>
              <Download />
            </Button>
            {(doc.status === "PENDING" || doc.status === "REJECTED") && (
              <Button size="icon" variant="destructive" onClick={() => deleteDoc.mutate(doc.id)}>
                <Trash2 />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
} 