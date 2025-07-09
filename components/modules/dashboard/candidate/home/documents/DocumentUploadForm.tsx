import { useState } from "react";
import { useUploadDocument } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { DocumentType } from "@/types/document";

const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: "CNI_RECTO", label: "CNI Recto" },
  { value: "CNI_VERSO", label: "CNI Verso" },
  { value: "ACTE_NAISSANCE", label: "Acte de naissance" },
  { value: "DIPLOME_BAC", label: "Diplôme Bac" },
  { value: "DIPLOME_SUP", label: "Diplôme Supérieur" },
  { value: "PHOTO_IDENTITE", label: "Photo d'identité" },
];

export function DocumentUploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<DocumentType | "">("");
  const upload = useUploadDocument();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file && type) {
      upload.mutate({ file, type });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 items-end">
       <Select value={type} onValueChange={(v: DocumentType | "") => setType(v)}>
        <option value="">Type de document</option>
        {DOCUMENT_TYPES.map((dt) => (
          <option key={dt.value} value={dt.value}>{dt.label}</option>
        ))}
      </Select>
      <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files?.[0] ?? null)} />
      <Button type="submit" disabled={!file || !type || upload.isPending}>
      +   {upload.isPending ? "Envoi..." : "Uploader"}
      </Button>
    </form>
  );
} 