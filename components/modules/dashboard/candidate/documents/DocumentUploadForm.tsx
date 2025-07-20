import { z } from "zod";
import { useRef } from "react";
import { useApplicationDocuments, useUploadDocument, useDeleteDocument, useDownloadDocument, useDownloadAllDocumentsZip } from "@/hooks/useDocuments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UploadCloud, Trash2, Download } from "lucide-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { UploadedDocument, DocumentType } from "@/types/document";

const DOCUMENTS = [
  { type: "CNI_RECTO" as DocumentType, label: "CNI (Recto)" },
  { type: "CNI_VERSO" as DocumentType, label: "CNI (Verso)" },
  { type: "ACTE_NAISSANCE" as DocumentType, label: "Acte de naissance" },
  { type: "DIPLOME_BAC" as DocumentType, label: "Diplôme du Bac" },
  { type: "DIPLOME_SUP" as DocumentType, label: "Diplôme Supérieur" },
  { type: "PHOTO_IDENTITE" as DocumentType, label: "Photo d'identité" },
];

const documentSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size > 0, "Un fichier est requis."),
  type: z.string(),
});

type DocumentFormValues = z.infer<typeof documentSchema>;

function DocumentCard({ type, label, userDoc, onUploadSuccess, applicationId }: { type: DocumentType; label: string; userDoc?: UploadedDocument; onUploadSuccess?: () => void; applicationId: number }) {
  const form = useForm<DocumentFormValues>({
    resolver: zodResolver(documentSchema),
    defaultValues: { type },
  });
  const uploadMutation = useUploadDocument(applicationId);
  const deleteMutation = useDeleteDocument(applicationId);
  const downloadMutation = useDownloadDocument();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  let badgeVariant: "default" | "secondary" | "destructive" = "secondary";
  if (userDoc?.status === "VALIDATED") badgeVariant = "default";
  else if (userDoc?.status === "REJECTED") badgeVariant = "destructive";

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6 flex flex-col items-center w-full max-w-md">
      <UploadCloud className="text-blue-500 mb-2" size={32} />
      <div className="font-semibold text-lg mb-1">{label}</div>
      <Badge variant={badgeVariant} className="mb-2">
        {!userDoc
          ? "Non déposé"
          : userDoc.status === "VALIDATED"
          ? "Validé"
          : userDoc.status === "REJECTED"
          ? "Rejeté"
          : userDoc.status === "PENDING"
          ? "En attente"
          : ""}
      </Badge>
      {userDoc ? (
        <div className="text-xs text-green-700 mb-2">Document déjà téléversé : <span className="font-semibold">{userDoc.fileName}</span></div>
      ) : (
        <div className="text-xs text-gray-400 mb-2">Aucun document téléversé</div>
      )}
      {userDoc?.status === "REJECTED" && userDoc.validationComment && (
        <div className="text-xs text-red-600 mb-2">Raison du rejet : {userDoc.validationComment}</div>
      )}
      <Form {...form}>
        <form
          className="flex flex-col gap-2 w-full"
          onSubmit={form.handleSubmit((values) => {
            uploadMutation.mutate({ file: values.file, type }, {
              onSuccess: () => {
                form.reset();
                if (onUploadSuccess) onUploadSuccess();
              }
            });
          })}
        >
          <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fichier</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept={
                      type === "PHOTO_IDENTITE"
                        ? ".jpg,.jpeg,.png"
                        : type === "CNI_RECTO" || type === "CNI_VERSO"
                        ? ".jpg,.jpeg,.png"
                        : ".pdf"
                    }
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        field.onChange(e.target.files[0]);
                      }
                    }}
                    disabled={uploadMutation.isPending || userDoc?.status === "VALIDATED"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {userDoc && (
            <Button
              type="submit"
              disabled={uploadMutation.isPending || userDoc?.status === "VALIDATED"}
              className="w-full"
            >
              Remplacer le document
            </Button>
          )}
          {!userDoc && (
            <Button
              type="submit"
              disabled={uploadMutation.isPending}
              className="w-full"
            >
              Téléverser son {label.toLowerCase()}
            </Button>
          )}
        </form>
      </Form>
      {userDoc && (
        <div className="flex gap-2 mt-2">
          {userDoc.status !== "VALIDATED" && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteMutation.mutate(userDoc.id)}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="mr-1 h-4 w-4" /> Supprimer
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const blob = await downloadMutation.mutateAsync(userDoc.id);
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = userDoc.fileName;
              a.click();
              window.URL.revokeObjectURL(url);
            }}
            disabled={downloadMutation.isPending}
          >
            <Download className="mr-1 h-4 w-4" /> Télécharger
          </Button>
        </div>
      )}
    </div>
  );
}

export function DocumentUploadForm({ applicationId, onUploadSuccess }: { applicationId: number; onUploadSuccess?: () => void }) {
  const { data: documents, isLoading } = useApplicationDocuments(applicationId);
  const downloadAllZip = useDownloadAllDocumentsZip(applicationId);
  if (isLoading) {
    return <div className="flex justify-center items-center min-h-[200px]">Chargement des documents...</div>;
  }
  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button
          variant="outline"
          onClick={async () => {
            const blob = await downloadAllZip.mutateAsync();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "mes-documents.zip";
            a.click();
            window.URL.revokeObjectURL(url);
          }}
          disabled={downloadAllZip.isPending}
        >
          {downloadAllZip.isPending ? "Téléchargement..." : "Télécharger tous mes documents"}
        </Button>
      </div>
      <div className="flex flex-wrap gap-6 justify-center">
        {DOCUMENTS.map((docType) => {
          const userDoc = documents?.find((d: UploadedDocument) => d.type === docType.type);
          return (
            <DocumentCard key={docType.type} type={docType.type as DocumentType} label={docType.label} userDoc={userDoc} onUploadSuccess={onUploadSuccess} applicationId={applicationId} />
          );
        })}
      </div>
    </div>
  );
} 