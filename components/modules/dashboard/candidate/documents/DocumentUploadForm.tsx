import { useApplicationDocuments, useDownloadUserDocumentsZip } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { UploadedDocumentDTO, DocumentType, UploadedDocument } from "@/types/document";
import { DocumentCard } from "./DocumentCard";
import { useMyApplications } from "@/hooks/useApplication";
import { DocumentCacheKeys } from "@/lib/const";
import { queryClient } from "@/providers";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ErrorMessage } from "@/components/ui/error-message";
import { toast } from "sonner";

// Liste des documents attendus
const DOCUMENTS: Array<{ type: DocumentType; label: string }> = [
  { type: DocumentType.CNI_RECTO, label: "CNI (Recto)/image" },
  { type: DocumentType.CNI_VERSO, label: "CNI (Verso)/image" },
  { type: DocumentType.BIRTH_CERTIFICATE, label: "Acte de naissance/pdf" },
  { type: DocumentType.DIPLOME_BAC, label: "Diplôme du Bac/pdf" },
  { type: DocumentType.PHOTO_IDENTITE, label: "Photo d'identité/image" },
  { type: DocumentType.DIPLOME_SUP, label: "Diplôme Supérieur(pas obligatoire)/pdf" },
];

interface DocumentUploadFormProps {
  applicationId?: number;
}

// Mapping sûr
function mapDtoToUploadedDocument(dto?: UploadedDocumentDTO): UploadedDocument | undefined {
  if (!dto) return undefined;
  return {
    ...dto,
    filePath: dto.fileName ?? "", // Utilise fileName comme chemin minimal
    label: dto.label ?? undefined,
  };
}

export function DocumentUploadForm({ applicationId: propApplicationId }: DocumentUploadFormProps = {}) {
  const { 
    data: myApplications, 
    isPending: applicationsLoading, 
    error: applicationsError,
    refetch: refetchApplications 
  } = useMyApplications();
  
  const applicationId = propApplicationId || myApplications?.[0]?.id;
  
  const { 
    data: documents = [], 
    refetch, 
    isLoading: documentsLoading,
    error: documentsError 
  } = useApplicationDocuments(applicationId);
  
  const downloadZipMutation = useDownloadUserDocumentsZip();

  // Gestion des erreurs d'applications
  if (applicationsError) {
    return (
      <ErrorMessage 
        message="Impossible de charger vos candidatures. Veuillez réessayer."
        onRetry={refetchApplications}
      />
    );
  }

  // Chargement des applications
  if (applicationsLoading) {
    return <LoadingSpinner />;
  }

  // Aucune candidature trouvée
  if (!applicationId) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">Aucune candidature active trouvée.</p>
        <p className="text-sm text-gray-500">Veuillez d&apos;abord créer une candidature pour téléverser vos documents.</p>
      </div>
    );
  }

  // Gestion des erreurs de documents
  if (documentsError) {
    return (
      <ErrorMessage 
        message="Impossible de charger les documents. Veuillez réessayer."
        onRetry={refetch}
      />
    );
  }

  const onUploadSuccess = () => {
    queryClient.invalidateQueries({ queryKey: DocumentCacheKeys.ByApplication(applicationId) });
  };

  // Dans le reduce :
  const userDocs = DOCUMENTS.reduce((acc, docInfo) => {
    acc[docInfo.type] = mapDtoToUploadedDocument(documents.find((d) => d.type === docInfo.type));
    return acc;
  }, {} as Record<DocumentType, UploadedDocument | undefined>);

  const handleDownloadAll = async () => {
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
    } catch (error: unknown) {
      let message = "Erreur lors du téléchargement du ZIP";
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: unknown }).response === "object" &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
      ) {
        message = (error as { response: { data: { message: string } } }).response.data.message;
      }
      toast.error(message);
    }
  };

  if (documentsLoading) {
    return <LoadingSpinner />;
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
          const userDoc = userDocs[type];

          return (
            <DocumentCard
              key={type}
              type={type}
              label={userDoc?.label || label} // Use userDoc.label if available, otherwise fallback to label
              userDoc={userDoc}
              applicationId={applicationId}
              onUploadSuccess={onUploadSuccess}
            />
          );
        })}
      </div>
    </div>
  );
}