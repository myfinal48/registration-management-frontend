"use client";
import { useRouter } from "next/navigation";
import { useApplicationById } from "@/hooks/useApplication";
import { useStepsByIds } from "@/hooks/useRegistration";

import { Separator } from "@/components/ui/separator";
import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Step1Data, Step2Data, Step3Data } from "@/types";

interface AgentApplicationProps {
  applicationId: string;
}

export function AgentApplication({ applicationId }: Readonly<AgentApplicationProps>) {
  const router = useRouter();
  const id = Number(applicationId);
  const {
    data: application,
    isLoading: appLoading,
    isError: appError,
  } = useApplicationById(id);

  const stepIds = application?.stepIds;
  const {
    data: steps,
    isLoading: stepsLoading,
    isError: stepsError,
  } = useStepsByIds(stepIds);

  const renderContent = () => {
    if (appLoading || stepsLoading) {
      return <Skeleton className="h-40 w-full" />;
    }
    if (appError || stepsError || !application || !steps) {
      return <div className="text-red-500">Erreur lors du chargement des données</div>;
    }

    const stepsMap = new Map<number, typeof steps[number]>();
    steps.forEach((s) => stepsMap.set(s.stepNumber, s));

    return (
      <div className="flex flex-col gap-6">
        {/* Step 1 */}
        {stepsMap.has(1) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 1 – Informations personnelles</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(1)?.dataObject as Step1Data | undefined;
                if (!data) return null;
                const rows = [
                  ["Nom", data.lastName],
                  ["Prénoms", data.firstNames.join(" ")],
                  ["Sexe", data.gender],
                  ["Date de naissance", data.birthDate],
                  ["Nationalité", data.nationality],
                  ["Type d'identité", data.idType],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
          </section>
        )}
        <Separator className="my-1" />
        {/* Step 2 */}
        {stepsMap.has(2) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 2 – Coordonnées</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(2)?.dataObject as Step2Data | undefined;
                if (!data) return null;
                const rows = [
                  ["Téléphone", data.phone],
                  ["Email", data.email],
                  ["Adresse", data.address],
                  ["Pays", data.country],
                  ["Ville", data.city],
                  ["District", data.district],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
          </section>
        )}
        <Separator className="my-6" />
        {/* Step 3 */}
        {stepsMap.has(3) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 3 – Parcours scolaire</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-sm">
              {(() => {
                const data = stepsMap.get(3)?.dataObject as Step3Data | undefined;
                if (!data) return null;
                const rows = [
                  ["École précédente", data.previousSchool],
                  ["Niveau d'éducation", data.educationLevel],
                  ["Année d'obtention", data.graduationYear],
                  ["Mention", data.honors],
                  ["Pays du diplôme", data.diplomaCountry],
                ];
                return rows.map(([label, value]) => (
                  <React.Fragment key={label}>
                    <div className="flex gap-4 py-1">
                      <span className="font-bold">{label}</span>
                      <span>{value}</span>
                    </div>
                  </React.Fragment>
                ));
              })()}
            </div>
          </section>
        )}
        {/* Step 4 documents */}
        {stepsMap.has(4) && (
          <section>
            <h2 className="mb-2 font-medium">Étape 4 – Documents</h2>
            <pre className="whitespace-pre-wrap text-sm">
              {JSON.stringify(stepsMap.get(4)?.dataObject, null, 2)}
            </pre>
          </section>
        )}
        {/* Step 5 majors */}
        {stepsMap.has(5) && (
          <section>
            <h2 className="mb-2 font-semibold">Étape 5 – Majors choisis</h2>
            <pre className="whitespace-pre-wrap text-sm">
              {JSON.stringify(stepsMap.get(5)?.dataObject, null, 2)}
            </pre>
          </section>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto py-8">
      <button className="mb-6 text-sm underline" onClick={router.back}>
        ← Retour
      </button>
      {renderContent()}
    </div>
  );
}