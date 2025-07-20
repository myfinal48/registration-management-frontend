import { useEffect } from "react";
import { useApplicationDocuments, useUploadDocument, useDeleteDocument, useDownloadDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Trash2, UploadCloud } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormMessage, FormControl } from "@/components/ui/form";
import { UploadedDocument, DocumentType } from "@/types/document";

const documentLabels: Record<string, string> = {
  CNI_RECTO: "CNI (Recto)",
  CNI_VERSO: "CNI (Verso)",
  ACTE_NAISSANCE: "Acte de naissance",
  DIPLOME_BAC: "Diplôme du Bac",
  DIPLOME_SUP: "Diplôme Supérieur",
  PHOTO_IDENTITE: "Photo d'identité",
};

const uploadSchema = z.object({
  file: z
    .any()
    .refine((file) => file && file.length === 1, "Un fichier est requis"),
});

type FormValues = z.infer<typeof uploadSchema>;

function DocumentCard({
  type,
  label,
  userDoc,
  applicationId,
  onUploadSuccess,
}: {
  type: DocumentType;
  label: string;
  userDoc?: UploadedDocument;
  applicationId: number;
  onUploadSuccess: () => void;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { file: undefined },
  });
  const uploadMutation = useUploadDocument(applicationId);
  const deleteMutation = useDeleteDocument(applicationId);
  const downloadMutation = useDownloadDocument();

  let badgeVariant: "default" | "secondary" | "destructive" = "secondary";
  let badgeLabel = "Non déposé";
  if (userDoc?.status === "VALIDATED") {
    badgeVariant = "default";
    badgeLabel = "Validé";
  } else if (userDoc?.status === "REJECTED") {
    badgeVariant = "destructive";
    badgeLabel = "Rejeté";
  } else if (userDoc?.status === "PENDING") {
    badgeVariant = "secondary";
    badgeLabel = "En attente";
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6 flex flex-col items-center w-full max-w-md">
      <UploadCloud className="text-blue-500 mb-2" size={32} />
      <div className="font-semibold text-lg mb-1">{label}</div>
      <Badge variant={badgeVariant} className="mb-2">{badgeLabel}</Badge>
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
            uploadMutation.mutate({ file: values.file[0], type }, {
              onSuccess: () => {
                form.reset();
                onUploadSuccess();
              },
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
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        field.onChange(e.target.files);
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
              onClick={() => deleteMutation.mutate(userDoc.id, { onSuccess: onUploadSuccess })}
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

export function DocumentUploadSection({ applicationId, requiredDocs, onAllDocsUploaded }: {
  applicationId: number;
  requiredDocs?: string[];
  onAllDocsUploaded?: (isAllUploaded: boolean) => void;
}) {
  const { data: documents = [], refetch } = useApplicationDocuments(applicationId);

  // Pour chaque type obligatoire, trouver le doc correspondant
  const docsByType: Record<string, UploadedDocument | undefined> = {};
  requiredDocs?.forEach((docType) => {
    docsByType[docType] = documents.find((doc) => doc.type === docType);
  });

  // allDocsUploaded = true si chaque doc obligatoire existe ET status VALIDATED
  const allDocsUploaded = requiredDocs
    ? requiredDocs.every((docType) =>
        docsByType[docType] && docsByType[docType]?.status === "VALIDATED"
      )
    : true;

  useEffect(() => {
    if (onAllDocsUploaded) onAllDocsUploaded(allDocsUploaded);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDocsUploaded, documents]);

  if (!applicationId || applicationId < 0) {
    return <div className="text-red-600">Aucune candidature valide trouvée.</div>;
  }

  return (
    <div className="flex flex-wrap gap-6 justify-center">
      {requiredDocs?.map((docType) => (
        <DocumentCard
          key={docType}
          type={docType as DocumentType}
          label={documentLabels[docType] || docType}
          userDoc={docsByType[docType]}
          applicationId={applicationId}
          onUploadSuccess={refetch}
        />
      ))}
    </div>
  );
} 