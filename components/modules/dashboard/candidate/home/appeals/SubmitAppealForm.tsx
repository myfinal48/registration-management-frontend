import { useState } from "react";
import { useSubmitAppeal } from "@/hooks/useAppeal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { AxiosError } from "axios";

export function SubmitAppealForm() {
  const [reason, setReason] = useState("");
  const submitAppeal = useSubmitAppeal();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Veuillez saisir la raison de votre recours.");
      return;
    }
    submitAppeal.mutate(reason, {
      onSuccess: () => {
        toast.success("Recours soumis avec succès !");
        setReason("");
      },
      onError: (err: unknown) => {
        const error = err as AxiosError<{ message?: string }>;
        toast.error(error.response?.data?.message || error.message || "Erreur lors de la soumission du recours");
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
      <div className="flex justify-end">
        <Button type="submit" disabled={submitAppeal.isPending}>
          {submitAppeal.isPending ? "Envoi..." : "Soumettre le recours"}
        </Button>
      </div>
    </form>
  );
} 