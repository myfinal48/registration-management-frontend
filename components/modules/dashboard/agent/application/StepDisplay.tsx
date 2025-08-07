import * as React from "react";
import { StepRegistration, Step1Data, Step2Data, Step3Data } from "@/types";

interface StepDisplayProps {
  step: StepRegistration;
}

const formatStepData = (step: StepRegistration): [string, React.ReactNode][] => {
  const { stepNumber, dataObject } = step;
  if (!dataObject) return [];

  switch (stepNumber) {
    case 1: {
      const data1 = dataObject as Step1Data;
      return [
        ["Nom", data1.lastName],
        ["Prénoms", data1.firstNames.join(" ")],
        ["Sexe", data1.gender],
        ["Date de naissance", data1.birthDate],
        ["Nationalité", data1.nationality],
        ["Type d'identité", data1.idType],
      ];
    }
    case 2: {
      const data2 = dataObject as Step2Data;
      return [
        ["Téléphone", data2.phone],
        ["Email", data2.email],
        ["Adresse", data2.address],
        ["Pays", data2.country],
        ["Ville", data2.city],
        ["District", data2.district],
      ];
    }
    case 3: {
      const data3 = dataObject as Step3Data;
      return [
        ["École précédente", data3.previousSchool],
        ["Niveau d'éducation", data3.educationLevel],
        ["Année d'obtention", data3.graduationYear],
        ["Mention", data3.honors],
        ["Pays du diplôme", data3.diplomaCountry],
      ];
    }
    default:
      return [];
  }
};

export const StepDisplay = ({ step }: StepDisplayProps) => {
  const rows = formatStepData(step);

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
      {rows.map(([label, value]) => (
        <React.Fragment key={label}>
          <div className="flex gap-4 py-1">
            <span className="font-bold">{label}</span>
            <span>{value}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
