import { useApplicationDocuments, useDownloadUserDocumentsZip } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { UploadedDocumentDTO, DocumentType, UploadedDocument } from "@/types/document";
import { DocumentCard } from "./DocumentCard";
import { useMyApplications } from "@/hooks/useApplication";
import { DocumentCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";

// Liste des documents attendus
const DOCUMENTS = [
  { type: "CNI_RECTO" as DocumentType, label: "CNI (Recto)" },
  { type: "CNI_VERSO" as DocumentType, label: "CNI (Verso)" },
  { type: "BIRTH_CERTIFICATE" as DocumentType, label: "Acte de naissance" },
  { type: "DIPLOME_BAC" as DocumentType, label: "Diplôme du Bac" },
  { type: "PHOTO_IDENTITE" as DocumentType, label: "Photo d'identité" },
  { type: "DIPLOME_SUP" as DocumentType, label: "Diplôme Supérieur" },
];

export function DocumentUploadForm() {

  const { data: myApplications, isPending } = useMyApplications();
  const applicationId = myApplications?.[0].id;
  const { data: documents = [], refetch, isLoading } = useApplicationDocuments(applicationId);
  const downloadZipMutation = useDownloadUserDocumentsZip();

  if (isPending) {
    return <div>Chargement de l&apos;application...</div>;
  }
  const onUploadSuccess = () => {
    if (applicationId) {
      queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
    }
  };

  const userDocs = DOCUMENTS.reduce((acc, docInfo) => {
    acc[docInfo.type] = documents.find((d) => d.type === docInfo.type);
    return acc;
  }, {} as Record<DocumentType, UploadedDocumentDTO | undefined>);

  const handleDownloadAll = async () => {
    if (!applicationId) return;
    try {
      const blob = await downloadZipMutation.mutateAsync();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `documents_candidature_${applicationId}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erreur lors du téléchargement du ZIP", error);
    }
  };

  if (isLoading) {
    return <div>Chargement des documents...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold">Déposez vos documents obligatoires</h3>
        <Button onClick={handleDownloadAll} disabled={downloadZipMutation.isPending}>
          <Download className="mr-2 h-4 w-4" />
          {downloadZipMutation.isPending ? "Téléchargement..." : "Tout télécharger (.zip)"}
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DOCUMENTS.map(({ type, label }) => {
          const userDocDTO = userDocs[type];
          const userDoc: UploadedDocument | undefined = userDocDTO
            ? { 
                ...userDocDTO, 
                filePath: '', 
                label: userDocDTO.label ?? undefined 
              }
            : undefined;

          return (
            <DocumentCard
              key={type}
              type={type}
              label={label}
              userDoc={userDoc}
              applicationId={applicationId!}
              onUploadSuccess={onUploadSuccess || refetch}
              backendType={type}
            />
          );
        })}
      </div>
    </div>
  );
}