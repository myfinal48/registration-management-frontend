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
import { toast } from "sonner";

const createUploadSchema = (acceptedTypes: string[], maxSizeMB: number = 5) => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  
  return z.object({
    file: z
      .unknown()
      .refine((file) => file && (file as FileList).length > 0, "Un fichier est requis")
      .refine((file) => {
        if (!file || (file as FileList).length === 0) return false;
        const fileType = (file as FileList)[0].type;
        return acceptedTypes.some(type => {
          if (type === '.pdf') return fileType === 'application/pdf';
          if (type === '.jpg' || type === '.jpeg') return fileType === 'image/jpeg';
          if (type === '.png') return fileType === 'image/png';
          return false;
        });
      }, `Type de fichier non supporté. Types acceptés: ${acceptedTypes.join(', ')}`)
      .refine((file) => {
        if (!file || (file as FileList).length === 0) return false;
        return (file as FileList)[0].size <= maxSizeBytes;
      }, `La taille du fichier ne doit pas dépasser ${maxSizeMB}MB`),
  });
};

interface DocumentCardProps {
  readonly type: DocumentType;
  readonly label: string;
  readonly userDoc?: UploadedDocument;
  readonly applicationId: number;
  readonly onUploadSuccess?: () => void;
}

function extractErrorMessage(error: unknown, fallback = "Une erreur est survenue") {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: unknown }).response === "object" &&
    (error as { response?: { data?: { message?: string } } }).response?.data?.message
  ) {
    return (error as { response: { data: { message: string } } }).response.data.message;
  }
  return fallback;
}

export function DocumentCard({
  type,
  label,
  userDoc,
  applicationId,
  onUploadSuccess,
}: Readonly<DocumentCardProps>) {
  const uploadMutation = useUploadDocument(applicationId);
  const deleteMutation = useDeleteDocument(applicationId);
  const downloadMutation = useDownloadDocument();
  
  const getAcceptedTypes = (docType: DocumentType) => {
    if (docType === "PHOTO_IDENTITE" || docType === "CNI_RECTO" || docType === "CNI_VERSO") {
      return [".jpg", ".jpeg", ".png"];
    }
    return [".pdf"];
  };
  
  const acceptedTypes = getAcceptedTypes(type);
  const acceptType = acceptedTypes.join(",");
  const uploadSchema = createUploadSchema(acceptedTypes);
  
  type FormValues = z.infer<typeof uploadSchema>;
  
  const form = useForm<FormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { file: undefined },
  });

  const onSubmit = (values: FormValues) => {
    uploadMutation.mutate(
      { file: (values.file as FileList)[0], type },
      {
        onSuccess: () => {
          form.reset();
          toast.success("Document téléversé avec succès !");
          if (onUploadSuccess) onUploadSuccess();
        },
        onError: (error: unknown) => {
          toast.error(extractErrorMessage(error, "Erreur lors du téléversement"));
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
  const isPendingStatus = userDoc?.status === DocumentStatus.PENDING;

  return (
    <div className="bg-card text-card-foreground rounded-lg shadow p-6 flex flex-col items-center w-full max-w-md">
      <UploadCloud className="text-primary mb-2" size={32} />
      <div className="font-semibold text-lg mb-1">{label}</div>
      <Badge variant={statusBadgeVariant} className="mb-2">{statusLabel}</Badge>
      {userDoc ? (
        <div className="text-xs text-green-600 dark:text-green-500 mb-2">Document déjà téléversé : <span className="font-semibold">{userDoc.fileName}</span></div>
      ) : (
        <div className="text-xs text-muted-foreground mb-2">Aucun document téléversé</div>
      )}
      {userDoc?.status === DocumentStatus.REJECTED && userDoc.validationComment && (
        <div className="text-xs text-destructive mb-2">Raison du rejet : {userDoc.validationComment}</div>
      )}
      {isValidated ? (
        <div className="w-full mt-2 text-sm text-muted-foreground text-center">
          {"Ce document a été validé. Le téléversement n'est plus autorisé."}
        </div>
      ) : isPendingStatus ? (
        <div className="w-full mt-2 text-sm text-muted-foreground text-center">
          {"Ce document est en attente de validation. Le téléversement n'est pas autorisé pour le moment."}
        </div>
      ) : (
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
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isProcessing} className="w-full">
              {userDoc ? "Remplacer" : "Téléverser"}
            </Button>
          </form>
        </Form>
      )}
      {userDoc && (
        <div className="flex gap-2 mt-2">
          {!isValidated && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteMutation.mutate(userDoc.id, { 
                onSuccess: () => {
                  toast.success("Document supprimé avec succès !");
                  if (onUploadSuccess) onUploadSuccess();
                },
                onError: (error: unknown) => {
                  toast.error(extractErrorMessage(error, "Erreur lors de la suppression"));
                }
              })}
              disabled={isProcessing}
            >
              <Trash2 className="mr-1 h-4 w-4" /> Supprimer
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                const response = await downloadMutation.mutateAsync({ id: userDoc.id, fileName: userDoc.fileName });
                const url = window.URL.createObjectURL(response.blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = userDoc.fileName;
                a.click();
                window.URL.revokeObjectURL(url);
              } catch (error: unknown) {
                toast.error(extractErrorMessage(error, "Erreur lors du téléchargement"));
              }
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
