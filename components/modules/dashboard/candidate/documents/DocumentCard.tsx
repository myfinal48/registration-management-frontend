import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { DocumentStatus, DocumentType, UploadedDocument } from "@/types/document";
import { useDeleteDocument, useDownloadDocument, useUploadDocument } from "@/hooks/useDocuments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Download, Trash2, UploadCloud } from "lucide-react";

const uploadSchema = z.object({
  file: z
    .any()
    .refine((file) => file && file.length > 0, "Un fichier est requis"),
});

type FormValues = z.infer<typeof uploadSchema>;

interface DocumentCardProps {
  type: DocumentType;
  backendType: string;
  label: string;
  userDoc?: UploadedDocument;
  applicationId: number;
  onUploadSuccess?: () => void;
}

export function DocumentCard({
  type,
  backendType,
  label,
  userDoc,
  applicationId,
  onUploadSuccess,
}: DocumentCardProps) {
  const uploadMutation = useUploadDocument(applicationId);
  const deleteMutation = useDeleteDocument(applicationId);
  const downloadMutation = useDownloadDocument();
  const form = useForm<FormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { file: undefined },
  });

  let acceptType = ".pdf";
  if (type === "PHOTO_IDENTITE" || type === "CNI_RECTO" || type === "CNI_VERSO") {
    acceptType = ".jpg,.jpeg,.png";
  }

  const onSubmit = (values: FormValues) => {
    uploadMutation.mutate(
      { file: values.file[0], type: backendType as DocumentType },
      {
        onSuccess: () => {
          form.reset();
          if (onUploadSuccess) onUploadSuccess();
        },
      }
    );
  };

  let statusLabel = "Non déposé";
  let statusBadgeVariant: "default" | "secondary" | "destructive" = "secondary";

  if (uploadMutation.isPending) {
    statusLabel = "En attente";
  } else if (userDoc) {
    switch (userDoc.status) {
      case DocumentStatus.VALIDATED:
        statusLabel = "Validé";
        statusBadgeVariant = "default";
        break;
      case DocumentStatus.REJECTED:
        statusLabel = "Rejeté";
        statusBadgeVariant = "destructive";
        break;
      case DocumentStatus.PENDING:
        statusLabel = "En attente";
        break;
    }
  }

  const isProcessing = uploadMutation.isPending || deleteMutation.isPending;
  const isValidated = userDoc?.status === DocumentStatus.VALIDATED;

  return (
    <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center w-full max-w-md">
      <UploadCloud className="text-blue-500 mb-2" size={32} />
      <div className="font-semibold text-lg mb-1">{label}</div>
      <Badge variant={statusBadgeVariant} className="mb-2">{statusLabel}</Badge>
      {userDoc ? (
        <div className="text-xs text-green-700 mb-2">Document déjà téléversé : <span className="font-semibold">{userDoc.fileName}</span></div>
      ) : (
        <div className="text-xs text-gray-400 mb-2">Aucun document téléversé</div>
      )}
      {userDoc?.status === DocumentStatus.REJECTED && userDoc.validationComment && (
        <div className="text-xs text-red-600 mb-2">Raison du rejet : {userDoc.validationComment}</div>
      )}
      <Form {...form}>
        <form className="flex flex-col gap-2 w-full" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fichier</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept={acceptType}
                    onChange={(e) => field.onChange(e.target.files)}
                    disabled={isProcessing || isValidated}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isProcessing || isValidated} className="w-full">
            {userDoc ? "Remplacer" : "Téléverser"}
          </Button>
        </form>
      </Form>
      {userDoc && (
        <div className="flex gap-2 mt-2">
          {!isValidated && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteMutation.mutate(userDoc.id, { onSuccess: onUploadSuccess })}
              disabled={isProcessing}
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
