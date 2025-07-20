"use client"
import { useState } from "react";
import { useSubmitAppeal } from "@/hooks/useAppeal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { useApplicationDocuments } from "@/hooks/useDocuments";
import type { SubmitAppealRequest } from "@/types/appeal";

export function SubmitAppealForm({ applicationId }: { applicationId: number }) {
  const [reason, setReason] = useState("");
  const [stepId, setStepId] = useState<number | undefined>(undefined);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const submitAppeal = useSubmitAppeal();
  const { data: documents } = useApplicationDocuments(applicationId);

  // Simule les étapes (à adapter selon ton modèle réel)
  const steps = [
    { id: 1, label: "Informations personnelles" },
    { id: 2, label: "Coordonnées" },
    { id: 3, label: "Parcours scolaire" },
  ];

  const handleDocToggle = (id: number) => {
    setSelectedDocs((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Veuillez saisir la raison de votre recours.");
      return;
    }
    const data: SubmitAppealRequest = {
      reason,
      stepId,
      documentIds: selectedDocs.length > 0 ? selectedDocs : undefined,
    };
    submitAppeal.mutate(data, {
      onSuccess: () => {
        toast.success("Recours soumis avec succès !");
        setReason("");
        setStepId(undefined);
        setSelectedDocs([]);
      },
      onError: (err: unknown) => {
        const error = err as AxiosError<{ message?: string }>;
        toast.error(error.response?.data?.message ?? error.message ?? "Erreur lors de la soumission du recours");
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl mx-auto">
      <label className="block font-medium mb-1">Motif du recours</label>
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="Expliquez pourquoi vous souhaitez faire un recours..."
        rows={4}
        disabled={submitAppeal.isPending}
      />
      <div>
        <label className="block font-medium mb-1">Étape concernée (optionnel)</label>
        <Select value={stepId?.toString() ?? ""} onValueChange={v => setStepId(v ? Number(v) : undefined)} disabled={submitAppeal.isPending}>
          <option value="">Aucune</option>
          {steps.map((step) => (
            <option key={step.id} value={step.id}>{step.label}</option>
          ))}
        </Select>
      </div>
      <div>
        <label className="block font-medium mb-1">Documents concernés (optionnel)</label>
        <div className="flex flex-col gap-2">
          {documents?.map((doc) => (
            <label key={doc.id} className="flex items-center gap-2">
              <Checkbox
                checked={selectedDocs.includes(doc.id)}
                onCheckedChange={() => handleDocToggle(doc.id)}
                disabled={submitAppeal.isPending}
              />
              <span>{doc.fileName}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={submitAppeal.isPending}>
          {submitAppeal.isPending ? "Envoi..." : "Soumettre le recours"}
        </Button>
      </div>
    </form>
  );
} 