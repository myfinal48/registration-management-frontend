import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { Major } from "@/types/registration";

interface Step4VoeuxFormProps {
  initialMajors?: number[];
  onNext: (selectedMajors: number[]) => void;
}

export function Step4VoeuxForm({ initialMajors, onNext }: Readonly<Step4VoeuxFormProps>) {
  const { data: majors = [] } = useQuery<Major[]>({
    queryKey: ["majors"],
    queryFn: async () => (await fetch("/api/majors").then(res => res.json())),
  });
  const [selectedMajors, setSelectedMajors] = useState<number[]>(initialMajors || []);

  const handleChange = (index: number, value: string) => {
    const newMajors = [...selectedMajors];
    newMajors[index] = Number(value);
    setSelectedMajors(newMajors);
  };

  const handleAdd = () => {
    if (selectedMajors.length < 3) setSelectedMajors([...selectedMajors, 0]);
  };

  const handleRemove = (index: number) => {
    setSelectedMajors(selectedMajors.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Filtrer les doublons et les 0
    const filtered = selectedMajors.filter((id, idx, arr) => id && arr.indexOf(id) === idx);
    if (filtered.length === 0) return;
    onNext(filtered);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-6xl mx-auto">
      <h3 className="font-medium mb-2">Choisissez vos vœux (filières) par ordre de préférence</h3>
      {selectedMajors.map((majorId, idx) => (
        <div key={idx} className="flex flex-row gap-4 items-center">
          <Select value={majorId ? String(majorId) : ""} onValueChange={v => handleChange(idx, v)}>
            <option value="">Sélectionner une filière</option>
            {majors.map((m) => (
              <option key={m.id} value={m.id} disabled={selectedMajors.includes(m.id) && m.id !== majorId}>
                {m.name}
              </option>
            ))}
          </Select>
          <Button type="button" variant="destructive" size="sm" onClick={() => handleRemove(idx)}>Supprimer</Button>
        </div>
      ))}
      {selectedMajors.length < 3 && (
        <Button type="button" variant="outline" onClick={handleAdd}>Ajouter un vœu</Button>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={selectedMajors.length === 0}>Valider mes vœux</Button>
      </div>
    </form>
  );
} 